import { expect } from "chai";
import { ethers } from "hardhat";
import { TipPost } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("TipPost", function () {
  let tipPost: TipPost;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;

  const LIKE_COST = ethers.parseEther("0.0001");
  const IMAGE_URL = "https://picsum.photos/400/300";
  const CAPTION = "My first post!";

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();
    const TipPostFactory = await ethers.getContractFactory("TipPost");
    tipPost = await TipPostFactory.deploy();
    await tipPost.waitForDeployment();
  });

  describe("Post Creation", function () {
    it("should create a post and emit PostCreated event", async function () {
      const tx = await tipPost.connect(user1).createPost(IMAGE_URL, CAPTION);
      const receipt = await tx.wait();
      const block = await ethers.provider.getBlock(receipt!.blockNumber);

      await expect(tx)
        .to.emit(tipPost, "PostCreated")
        .withArgs(1, user1.address, IMAGE_URL, CAPTION, block!.timestamp);

      const post = await tipPost.posts(1);
      expect(post.id).to.equal(1);
      expect(post.creator).to.equal(user1.address);
      expect(post.imageUrl).to.equal(IMAGE_URL);
      expect(post.caption).to.equal(CAPTION);
      expect(post.likes).to.equal(0);
      expect(post.totalEarned).to.equal(0);
      expect(await tipPost.postCount()).to.equal(1);
    });

    it("should reject posts with empty image URL", async function () {
      await expect(
        tipPost.connect(user1).createPost("", CAPTION)
      ).to.be.revertedWith("Image URL cannot be empty");
    });

    it("should reject posts with empty caption", async function () {
      await expect(
        tipPost.connect(user1).createPost(IMAGE_URL, "")
      ).to.be.revertedWith("Caption cannot be empty");
    });
  });

  describe("Liking Posts", function () {
    beforeEach(async function () {
      await tipPost.connect(user1).createPost(IMAGE_URL, CAPTION);
    });

    it("should like a post and transfer ETH to creator", async function () {
      const creatorBalanceBefore = await ethers.provider.getBalance(user1.address);

      const tx = await tipPost.connect(user2).likePost(1, { value: LIKE_COST });

      await expect(tx)
        .to.emit(tipPost, "PostLiked")
        .withArgs(1, user2.address, user1.address, 1, LIKE_COST);

      const creatorBalanceAfter = await ethers.provider.getBalance(user1.address);
      expect(creatorBalanceAfter - creatorBalanceBefore).to.equal(LIKE_COST);

      const post = await tipPost.posts(1);
      expect(post.likes).to.equal(1);
      expect(post.totalEarned).to.equal(LIKE_COST);

      const totalEarned = await tipPost.totalEarnedByUser(user1.address);
      expect(totalEarned).to.equal(LIKE_COST);

      expect(await tipPost.checkLiked(1, user2.address)).to.be.true;
    });

    it("should reject double likes", async function () {
      await tipPost.connect(user2).likePost(1, { value: LIKE_COST });

      await expect(
        tipPost.connect(user2).likePost(1, { value: LIKE_COST })
      ).to.be.revertedWith("Already liked this post");
    });

    it("should reject self-likes", async function () {
      await expect(
        tipPost.connect(user1).likePost(1, { value: LIKE_COST })
      ).to.be.revertedWith("Cannot like your own post");
    });

    it("should reject likes with insufficient ETH", async function () {
      await expect(
        tipPost.connect(user2).likePost(1, { value: ethers.parseEther("0.00001") })
      ).to.be.revertedWith("Insufficient ETH sent");
    });

    it("should reject likes on non-existent posts", async function () {
      await expect(
        tipPost.connect(user2).likePost(999, { value: LIKE_COST })
      ).to.be.revertedWith("Post does not exist");
    });
  });

  describe("View Functions", function () {
    it("should return all posts via getAllPosts", async function () {
      await tipPost.connect(user1).createPost(IMAGE_URL, CAPTION);
      await tipPost.connect(user2).createPost("https://picsum.photos/500/400", "Second post");

      const allPosts = await tipPost.getAllPosts();
      expect(allPosts.length).to.equal(2);
      expect(allPosts[0].creator).to.equal(user1.address);
      expect(allPosts[1].creator).to.equal(user2.address);
    });

    it("should correctly report liked status via checkLiked", async function () {
      await tipPost.connect(user1).createPost(IMAGE_URL, CAPTION);

      expect(await tipPost.checkLiked(1, user2.address)).to.be.false;

      await tipPost.connect(user2).likePost(1, { value: LIKE_COST });

      expect(await tipPost.checkLiked(1, user2.address)).to.be.true;
    });
  });
});
