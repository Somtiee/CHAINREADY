import { analyzeSource } from "./analyze";

export const DEMO_CONTRACT_SOURCE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title QIE Payroll Vault
/// @notice Sample contract used by the ChainReady interactive preview.
/// @dev This source is intentionally imperfect. It is not a production template.
contract PayrollVault {
    address public owner;
    uint256 public feeBps = 25;
    mapping(address => uint256) public balances;

    event Deposit(address indexed account, uint256 amount);

    constructor() {
        owner = msg.sender;
    }

    function deposit() external payable {
        balances[msg.sender] += msg.value;
        emit Deposit(msg.sender, msg.value);
    }

    function withdraw(uint256 amount) external {
        require(balances[msg.sender] >= amount, "insufficient balance");
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "transfer failed");
        balances[msg.sender] -= amount;
    }

    function setFee(uint256 nextFee) external {
        require(msg.sender == owner, "not owner");
        feeBps = nextFee;
    }

    function sweep(address payable recipient) external {
        uint256 balance = address(this).balance;
        (bool ok, ) = recipient.call{value: balance}("");
        require(ok, "sweep failed");
    }

    function emergencyExit() external {
        require(tx.origin == owner, "not owner");
        selfdestruct(payable(owner));
    }

    function quote(uint256 amount) external view returns (uint256) {
        return amount - ((amount * feeBps) / 10_000);
    }
}
`;

export const DEMO_CONTRACT_NAME = "PayrollVault.sol";

export function buildDemoReport() {
  return analyzeSource(DEMO_CONTRACT_SOURCE, {
    network: "testnet",
    contractName: DEMO_CONTRACT_NAME,
    id: "rep_demo_phase1_payroll_vault",
    now: new Date("2026-11-22T00:00:00.000Z"),
  });
}
