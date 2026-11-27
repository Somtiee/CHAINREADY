// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// @title ChainReady Readiness Registry
/// @notice Phase 4 scaffold for anchoring sealed readiness reports on QIE.
/// @dev This contract is not deployed, audited, or used by the Phase 1 app.
///      It accepts one immutable attester chosen at deployment and records one
///      attestation per report hash. The interface may change before Phase 4.
contract ReadinessRegistry {
    struct Attestation {
        bytes32 sourceHash;
        uint64 attestedAt;
        uint8 score;
        bool revoked;
    }

    /// @notice The only address allowed to publish and revoke attestations.
    address public immutable attester;

    mapping(bytes32 reportHash => Attestation) private _attestations;

    event ReportAttested(
        bytes32 indexed reportHash,
        bytes32 indexed sourceHash,
        address indexed attester,
        uint8 score,
        uint64 attestedAt
    );
    event ReportRevoked(bytes32 indexed reportHash, address indexed attester);

    error ZeroAttester();
    error NotAttester(address caller);
    error ZeroReportHash();
    error ZeroSourceHash();
    error ScoreOutOfRange(uint8 score);
    error AlreadyAttested(bytes32 reportHash);
    error NotAttested(bytes32 reportHash);
    error AlreadyRevoked(bytes32 reportHash);

    modifier onlyAttester() {
        if (msg.sender != attester) revert NotAttester(msg.sender);
        _;
    }

    constructor(address initialAttester) {
        if (initialAttester == address(0)) revert ZeroAttester();
        attester = initialAttester;
    }

    /// @notice Anchor a sealed report hash and its source fingerprint.
    /// @param reportHash SHA-256 hash of the canonical report payload.
    /// @param sourceHash SHA-256 hash of the normalized source file.
    /// @param score Readiness score from 0 to 100.
    function attest(bytes32 reportHash, bytes32 sourceHash, uint8 score) external onlyAttester {
        if (reportHash == bytes32(0)) revert ZeroReportHash();
        if (sourceHash == bytes32(0)) revert ZeroSourceHash();
        if (score > 100) revert ScoreOutOfRange(score);
        if (_attestations[reportHash].attestedAt != 0) revert AlreadyAttested(reportHash);

        uint64 attestedAt = uint64(block.timestamp);
        _attestations[reportHash] = Attestation({
            sourceHash: sourceHash,
            attestedAt: attestedAt,
            score: score,
            revoked: false
        });

        emit ReportAttested(reportHash, sourceHash, msg.sender, score, attestedAt);
    }

    /// @notice Mark an existing attestation as revoked without deleting history.
    function revoke(bytes32 reportHash) external onlyAttester {
        Attestation storage record = _attestations[reportHash];
        if (record.attestedAt == 0) revert NotAttested(reportHash);
        if (record.revoked) revert AlreadyRevoked(reportHash);

        record.revoked = true;
        emit ReportRevoked(reportHash, msg.sender);
    }

    /// @notice Return the stored attestation, reverting if none exists.
    function getAttestation(bytes32 reportHash) external view returns (Attestation memory) {
        Attestation memory record = _attestations[reportHash];
        if (record.attestedAt == 0) revert NotAttested(reportHash);
        return record;
    }

    /// @notice Whether a report hash has ever been attested.
    function hasAttestation(bytes32 reportHash) external view returns (bool) {
        return _attestations[reportHash].attestedAt != 0;
    }
}
