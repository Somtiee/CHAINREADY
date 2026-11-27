// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// @title ChainReady Release Passport Registry
/// @notice Stores minimal report commitments published by developer wallets.
/// @dev A commitment proves only that a wallet published a hash at a time. It
///      does not certify security, authorship of source code, or audit status.
contract ChainReadyRegistry {
    struct ReleaseCommitment {
        address publisher;
        bytes32 projectId;
        bytes32 releaseId;
        bytes32 reportHash;
        uint64 scannedChainId;
        uint64 scanBlock;
        bytes16 schemaVersion;
        uint64 publishedAt;
        bool revoked;
    }

    mapping(bytes32 commitmentKey => ReleaseCommitment) private _commitments;

    event ReleasePublished(
        bytes32 indexed commitmentKey,
        address indexed publisher,
        bytes32 indexed projectId,
        bytes32 releaseId,
        bytes32 reportHash,
        uint64 scannedChainId,
        uint64 scanBlock,
        bytes16 schemaVersion,
        uint64 publishedAt
    );
    event ReleaseUpdated(
        bytes32 indexed commitmentKey,
        address indexed publisher,
        bytes32 indexed previousReportHash,
        bytes32 reportHash,
        uint64 scannedChainId,
        uint64 scanBlock,
        bytes16 schemaVersion,
        uint64 publishedAt
    );
    event ReleaseRevoked(
        bytes32 indexed commitmentKey,
        address indexed publisher,
        bytes32 indexed reportHash,
        uint64 revokedAt
    );

    error ZeroProjectId();
    error ZeroReleaseId();
    error ZeroReportHash();
    error ZeroChainId();
    error ZeroScanBlock();
    error EmptySchemaVersion();
    error ReleaseAlreadyExists(bytes32 commitmentKey);
    error ReleaseNotFound(bytes32 commitmentKey);
    error IdenticalReportHash(bytes32 reportHash);
    error ReleaseAlreadyRevoked(bytes32 commitmentKey);

    function commitmentKey(
        address publisher,
        bytes32 projectId,
        bytes32 releaseId
    ) public pure returns (bytes32) {
        return keccak256(abi.encode(publisher, projectId, releaseId));
    }

    function publishRelease(
        bytes32 projectId,
        bytes32 releaseId,
        bytes32 reportHash,
        uint64 scannedChainId,
        uint64 scanBlock,
        bytes16 schemaVersion
    ) external returns (bytes32 key) {
        _validate(projectId, releaseId, reportHash, scannedChainId, scanBlock, schemaVersion);
        key = commitmentKey(msg.sender, projectId, releaseId);
        if (_commitments[key].publishedAt != 0) revert ReleaseAlreadyExists(key);

        uint64 publishedAt = uint64(block.timestamp);
        _commitments[key] = ReleaseCommitment({
            publisher: msg.sender,
            projectId: projectId,
            releaseId: releaseId,
            reportHash: reportHash,
            scannedChainId: scannedChainId,
            scanBlock: scanBlock,
            schemaVersion: schemaVersion,
            publishedAt: publishedAt,
            revoked: false
        });
        emit ReleasePublished(key, msg.sender, projectId, releaseId, reportHash, scannedChainId, scanBlock, schemaVersion, publishedAt);
    }

    function publishUpdatedRelease(
        bytes32 projectId,
        bytes32 releaseId,
        bytes32 reportHash,
        uint64 scannedChainId,
        uint64 scanBlock,
        bytes16 schemaVersion
    ) external returns (bytes32 key) {
        _validate(projectId, releaseId, reportHash, scannedChainId, scanBlock, schemaVersion);
        key = commitmentKey(msg.sender, projectId, releaseId);
        ReleaseCommitment storage current = _commitments[key];
        if (current.publishedAt == 0) revert ReleaseNotFound(key);
        if (current.reportHash == reportHash) revert IdenticalReportHash(reportHash);

        bytes32 previousReportHash = current.reportHash;
        uint64 publishedAt = uint64(block.timestamp);
        current.reportHash = reportHash;
        current.scannedChainId = scannedChainId;
        current.scanBlock = scanBlock;
        current.schemaVersion = schemaVersion;
        current.publishedAt = publishedAt;
        current.revoked = false;
        emit ReleaseUpdated(key, msg.sender, previousReportHash, reportHash, scannedChainId, scanBlock, schemaVersion, publishedAt);
    }

    function revokeRelease(bytes32 projectId, bytes32 releaseId) external {
        bytes32 key = commitmentKey(msg.sender, projectId, releaseId);
        ReleaseCommitment storage current = _commitments[key];
        if (current.publishedAt == 0) revert ReleaseNotFound(key);
        if (current.revoked) revert ReleaseAlreadyRevoked(key);
        current.revoked = true;
        emit ReleaseRevoked(key, msg.sender, current.reportHash, uint64(block.timestamp));
    }

    function getRelease(
        address publisher,
        bytes32 projectId,
        bytes32 releaseId
    ) external view returns (ReleaseCommitment memory) {
        bytes32 key = commitmentKey(publisher, projectId, releaseId);
        ReleaseCommitment memory current = _commitments[key];
        if (current.publishedAt == 0) revert ReleaseNotFound(key);
        return current;
    }

    function hasRelease(address publisher, bytes32 projectId, bytes32 releaseId) external view returns (bool) {
        return _commitments[commitmentKey(publisher, projectId, releaseId)].publishedAt != 0;
    }

    function _validate(
        bytes32 projectId,
        bytes32 releaseId,
        bytes32 reportHash,
        uint64 scannedChainId,
        uint64 scanBlock,
        bytes16 schemaVersion
    ) private pure {
        if (projectId == bytes32(0)) revert ZeroProjectId();
        if (releaseId == bytes32(0)) revert ZeroReleaseId();
        if (reportHash == bytes32(0)) revert ZeroReportHash();
        if (scannedChainId == 0) revert ZeroChainId();
        if (scanBlock == 0) revert ZeroScanBlock();
        if (schemaVersion == bytes16(0)) revert EmptySchemaVersion();
    }
}

