// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TipPost {
    struct Post {
        uint256 id;
        address creator;
        string imageUrl;
        string caption;
        uint256 likes;
        uint256 totalEarned;
        uint256 timestamp;
    }

    uint256 public postCount;
    uint256 public constant LIKE_COST = 0.0001 ether;

    mapping(uint256 => Post) public posts;
    mapping(uint256 => mapping(address => bool)) public hasLiked;
    mapping(address => uint256) public totalEarnedByUser;

    event PostCreated(
        uint256 indexed id,
        address indexed creator,
        string imageUrl,
        string caption,
        uint256 timestamp
    );

    event PostLiked(
        uint256 indexed postId,
        address indexed liker,
        address indexed creator,
        uint256 totalLikes,
        uint256 totalEarned
    );

    function createPost(string calldata imageUrl, string calldata caption) external {
        require(bytes(imageUrl).length > 0, "Image URL cannot be empty");
        require(bytes(caption).length > 0, "Caption cannot be empty");

        postCount++;

        posts[postCount] = Post({
            id: postCount,
            creator: msg.sender,
            imageUrl: imageUrl,
            caption: caption,
            likes: 0,
            totalEarned: 0,
            timestamp: block.timestamp
        });

        emit PostCreated(postCount, msg.sender, imageUrl, caption, block.timestamp);
    }

    function likePost(uint256 postId) external payable {
        require(postId > 0 && postId <= postCount, "Post does not exist");
        require(msg.value >= LIKE_COST, "Insufficient ETH sent");
        require(!hasLiked[postId][msg.sender], "Already liked this post");

        Post storage post = posts[postId];
        require(post.creator != msg.sender, "Cannot like your own post");

        post.likes++;
        post.totalEarned += msg.value;
        totalEarnedByUser[post.creator] += msg.value;

        hasLiked[postId][msg.sender] = true;

        (bool success, ) = payable(post.creator).call{value: msg.value}("");
        require(success, "ETH transfer failed");

        emit PostLiked(postId, msg.sender, post.creator, post.likes, post.totalEarned);
    }

    function getAllPosts() external view returns (Post[] memory) {
        Post[] memory allPosts = new Post[](postCount);

        for (uint256 i = 1; i <= postCount; i++) {
            allPosts[i - 1] = posts[i];
        }

        return allPosts;
    }

    function checkLiked(uint256 postId, address user) external view returns (bool) {
        return hasLiked[postId][user];
    }
}
