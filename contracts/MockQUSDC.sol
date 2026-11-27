// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// @notice Local-development token only. It is not QUSDC and must never be
///         configured on QIE Mainnet or presented as an asset with value.
contract MockQUSDC {
    string public constant name = "Mock QUSDC";
    string public constant symbol = "mQUSDC";
    uint8 public constant decimals = 6;
    uint256 public totalSupply;
    mapping(address account => uint256) public balanceOf;

    event Transfer(address indexed from, address indexed to, uint256 value);

    error ZeroRecipient();
    error InsufficientBalance(uint256 available, uint256 required);

    constructor(uint256 initialSupply) {
        totalSupply = initialSupply;
        balanceOf[msg.sender] = initialSupply;
        emit Transfer(address(0), msg.sender, initialSupply);
    }

    function transfer(address to, uint256 value) external returns (bool) {
        if (to == address(0)) revert ZeroRecipient();
        uint256 available = balanceOf[msg.sender];
        if (available < value) revert InsufficientBalance(available, value);
        unchecked {
            balanceOf[msg.sender] = available - value;
            balanceOf[to] += value;
        }
        emit Transfer(msg.sender, to, value);
        return true;
    }
}
