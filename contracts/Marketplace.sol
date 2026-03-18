// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Marketplace {
    struct Resource {
        uint256 id;
        address payable lecturer;
        uint256 price;
        string uri;
        address owner;
    }

    uint256 public nextResourceId;
    mapping(uint256 => Resource) public resources;
    mapping(uint256 => address) public resourceOwners;
    uint256 public constant COMMISSION_PERCENT = 5;
    address public platformOwner;

    event ResourcePublished(uint256 indexed id, address indexed lecturer, uint256 price, string uri);
    event ResourcePurchased(uint256 indexed id, address indexed student, uint256 price);

    constructor() {
        platformOwner = msg.sender;
    }

    function publishResource(uint256 price, string memory uri) external {
        require(price > 0, "Price must be positive");
        uint256 id = nextResourceId++;
        resources[id] = Resource({
            id: id,
            lecturer: payable(msg.sender),
            price: price,
            uri: uri,
            owner: address(0)
        });
        emit ResourcePublished(id, msg.sender, price, uri);
    }

    function purchaseResource(uint256 id) external payable {
        Resource storage resource = resources[id];
        require(resource.price > 0, "Resource does not exist");
        require(msg.value == resource.price, "Incorrect ETH amount");
        require(resource.owner == address(0), "Already purchased");

        uint256 commission = (msg.value * COMMISSION_PERCENT) / 100;
        uint256 lecturerAmount = msg.value - commission;

        // Transfer commission to platform owner
        payable(platformOwner).transfer(commission);
        // Transfer remaining to lecturer
        resource.lecturer.transfer(lecturerAmount);

        resource.owner = msg.sender;
        resourceOwners[id] = msg.sender;

        emit ResourcePurchased(id, msg.sender, msg.value);
    }

    function getResource(uint256 id) external view returns (Resource memory) {
        return resources[id];
    }
}
