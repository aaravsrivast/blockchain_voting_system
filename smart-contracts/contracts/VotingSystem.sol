// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title VotingSystem
 * @notice Decentralized voting platform with admin-controlled elections,
 *         registered voters, and on-chain vote counting.
 * @dev Uses wallet addresses for voter identity — no PII stored on-chain.
 */
contract VotingSystem is ReentrancyGuard {
    // ─── Structs ───────────────────────────────────────────────────────────────

    struct Election {
        string title;
        string description;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        bool isEnded;
        uint256 candidateCount;
        uint256 voterCount;
        uint256 totalVotes;
    }

    struct Candidate {
        uint256 id;
        string name;
        string party;
        uint256 voteCount;
        bool exists;
    }

    // ─── State ───────────────────────────────────────────────────────────────

    address public admin;
    uint256 public electionCount;

    mapping(uint256 => Election) public elections;
    mapping(uint256 => mapping(uint256 => Candidate)) public candidates;
    mapping(uint256 => mapping(address => bool)) public registeredVoters;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(uint256 => mapping(address => uint256)) public voterChoice;

    // ─── Events ──────────────────────────────────────────────────────────────

    event ElectionCreated(
        uint256 indexed electionId,
        string title,
        uint256 startTime,
        uint256 endTime
    );
    event CandidateAdded(
        uint256 indexed electionId,
        uint256 indexed candidateId,
        string name,
        string party
    );
    event VoterRegistered(uint256 indexed electionId, address indexed voter);
    event ElectionStarted(uint256 indexed electionId, uint256 startTime);
    event ElectionEnded(uint256 indexed electionId, uint256 endTime);
    event VoteCast(
        uint256 indexed electionId,
        address indexed voter,
        uint256 indexed candidateId
    );

    // ─── Modifiers ───────────────────────────────────────────────────────────

    modifier onlyAdmin() {
        require(msg.sender == admin, "VotingSystem: caller is not admin");
        _;
    }

    modifier electionExists(uint256 _electionId) {
        require(_electionId < electionCount, "VotingSystem: election does not exist");
        _;
    }

    modifier onlyRegisteredVoter(uint256 _electionId) {
        require(
            registeredVoters[_electionId][msg.sender],
            "VotingSystem: voter not registered"
        );
        _;
    }

    modifier electionActive(uint256 _electionId) {
        Election storage e = elections[_electionId];
        require(e.isActive, "VotingSystem: election is not active");
        require(!e.isEnded, "VotingSystem: election has ended");
        require(
            block.timestamp >= e.startTime,
            "VotingSystem: election has not started"
        );
        require(
            block.timestamp <= e.endTime,
            "VotingSystem: election voting period ended"
        );
        _;
    }

    modifier electionEnded(uint256 _electionId) {
        Election storage e = elections[_electionId];
        require(
            e.isEnded || block.timestamp > e.endTime,
            "VotingSystem: election has not ended"
        );
        _;
    }

    // ─── Constructor ─────────────────────────────────────────────────────────

    constructor() {
        admin = msg.sender;
    }

    // ─── Admin Functions ─────────────────────────────────────────────────────

    /**
     * @notice Create a new election with a scheduled start and end time.
     * @param _title Human-readable election title.
     * @param _description Election description.
     * @param _startTime Unix timestamp when voting opens.
     * @param _endTime Unix timestamp when voting closes.
     */
    function createElection(
        string calldata _title,
        string calldata _description,
        uint256 _startTime,
        uint256 _endTime
    ) external onlyAdmin returns (uint256) {
        require(bytes(_title).length > 0, "VotingSystem: title required");
        require(_endTime > _startTime, "VotingSystem: invalid time range");
        require(_startTime > block.timestamp, "VotingSystem: start must be in future");

        uint256 electionId = electionCount;
        elections[electionId] = Election({
            title: _title,
            description: _description,
            startTime: _startTime,
            endTime: _endTime,
            isActive: false,
            isEnded: false,
            candidateCount: 0,
            voterCount: 0,
            totalVotes: 0
        });

        electionCount++;
        emit ElectionCreated(electionId, _title, _startTime, _endTime);
        return electionId;
    }

    /**
     * @notice Add a candidate to an election before it starts.
     */
    function addCandidate(
        uint256 _electionId,
        string calldata _name,
        string calldata _party
    ) external onlyAdmin electionExists(_electionId) {
        Election storage e = elections[_electionId];
        require(!e.isActive, "VotingSystem: cannot add candidate after start");
        require(!e.isEnded, "VotingSystem: election ended");
        require(bytes(_name).length > 0, "VotingSystem: candidate name required");

        uint256 candidateId = e.candidateCount;
        candidates[_electionId][candidateId] = Candidate({
            id: candidateId,
            name: _name,
            party: _party,
            voteCount: 0,
            exists: true
        });

        e.candidateCount++;
        emit CandidateAdded(_electionId, candidateId, _name, _party);
    }

    /**
     * @notice Register a voter by wallet address for a specific election.
     * @dev Only wallet addresses are stored — no personal identity data.
     */
    function registerVoter(
        uint256 _electionId,
        address _voter
    ) external onlyAdmin electionExists(_electionId) {
        Election storage e = elections[_electionId];
        require(!e.isEnded, "VotingSystem: election ended");
        require(_voter != address(0), "VotingSystem: invalid voter address");
        require(
            !registeredVoters[_electionId][_voter],
            "VotingSystem: voter already registered"
        );

        registeredVoters[_electionId][_voter] = true;
        e.voterCount++;
        emit VoterRegistered(_electionId, _voter);
    }

    /**
     * @notice Batch-register multiple voters in one transaction.
     */
    function registerVotersBatch(
        uint256 _electionId,
        address[] calldata _voters
    ) external onlyAdmin electionExists(_electionId) {
        for (uint256 i = 0; i < _voters.length; i++) {
            address voter = _voters[i];
            if (
                voter != address(0) &&
                !registeredVoters[_electionId][voter]
            ) {
                registeredVoters[_electionId][voter] = true;
                elections[_electionId].voterCount++;
                emit VoterRegistered(_electionId, voter);
            }
        }
    }

    /**
     * @notice Activate an election so registered voters can cast votes.
     */
    function startElection(
        uint256 _electionId
    ) external onlyAdmin electionExists(_electionId) {
        Election storage e = elections[_electionId];
        require(!e.isActive, "VotingSystem: already active");
        require(!e.isEnded, "VotingSystem: election ended");
        require(e.candidateCount > 0, "VotingSystem: no candidates");
        require(
            block.timestamp >= e.startTime,
            "VotingSystem: start time not reached"
        );

        e.isActive = true;
        emit ElectionStarted(_electionId, block.timestamp);
    }

    /**
     * @notice End an election and prevent further votes.
     */
    function endElection(
        uint256 _electionId
    ) external onlyAdmin electionExists(_electionId) {
        Election storage e = elections[_electionId];
        require(e.isActive, "VotingSystem: election not active");
        require(!e.isEnded, "VotingSystem: already ended");

        e.isActive = false;
        e.isEnded = true;
        emit ElectionEnded(_electionId, block.timestamp);
    }

    // ─── Voter Functions ─────────────────────────────────────────────────────

    /**
     * @notice Cast a vote for a candidate. One vote per wallet per election.
     * @param _electionId The election to vote in.
     * @param _candidateId The candidate to vote for.
     */
    function castVote(
        uint256 _electionId,
        uint256 _candidateId
    )
        external
        nonReentrant
        electionExists(_electionId)
        onlyRegisteredVoter(_electionId)
        electionActive(_electionId)
    {
        require(
            !hasVoted[_electionId][msg.sender],
            "VotingSystem: already voted"
        );

        Candidate storage candidate = candidates[_electionId][_candidateId];
        require(candidate.exists, "VotingSystem: candidate does not exist");

        hasVoted[_electionId][msg.sender] = true;
        voterChoice[_electionId][msg.sender] = _candidateId;
        candidate.voteCount++;
        elections[_electionId].totalVotes++;

        emit VoteCast(_electionId, msg.sender, _candidateId);
    }

    // ─── View Functions ──────────────────────────────────────────────────────

    function getElection(
        uint256 _electionId
    )
        external
        view
        electionExists(_electionId)
        returns (
            string memory title,
            string memory description,
            uint256 startTime,
            uint256 endTime,
            bool isActive,
            bool isEnded,
            uint256 candidateCount,
            uint256 voterCount,
            uint256 totalVotes
        )
    {
        Election storage e = elections[_electionId];
        return (
            e.title,
            e.description,
            e.startTime,
            e.endTime,
            e.isActive,
            e.isEnded,
            e.candidateCount,
            e.voterCount,
            e.totalVotes
        );
    }

    function getCandidate(
        uint256 _electionId,
        uint256 _candidateId
    )
        external
        view
        electionExists(_electionId)
        returns (
            uint256 id,
            string memory name,
            string memory party,
            uint256 voteCount,
            bool exists
        )
    {
        Candidate storage c = candidates[_electionId][_candidateId];
        return (c.id, c.name, c.party, c.voteCount, c.exists);
    }

    function getAllCandidates(
        uint256 _electionId
    ) external view electionExists(_electionId) returns (Candidate[] memory) {
        Election storage e = elections[_electionId];
        Candidate[] memory result = new Candidate[](e.candidateCount);

        for (uint256 i = 0; i < e.candidateCount; i++) {
            result[i] = candidates[_electionId][i];
        }
        return result;
    }

    function isVoterRegistered(
        uint256 _electionId,
        address _voter
    ) external view electionExists(_electionId) returns (bool) {
        return registeredVoters[_electionId][_voter];
    }

    function hasVoterVoted(
        uint256 _electionId,
        address _voter
    ) external view electionExists(_electionId) returns (bool) {
        return hasVoted[_electionId][_voter];
    }

    function getVoterChoice(
        uint256 _electionId,
        address _voter
    ) external view electionExists(_electionId) returns (uint256) {
        require(
            hasVoted[_electionId][_voter],
            "VotingSystem: voter has not voted"
        );
        return voterChoice[_electionId][_voter];
    }

    function getElectionStatus(
        uint256 _electionId
    )
        external
        view
        electionExists(_electionId)
        returns (string memory status)
    {
        Election storage e = elections[_electionId];
        if (e.isEnded) return "Ended";
        if (e.isActive) return "Active";
        if (block.timestamp < e.startTime) return "Scheduled";
        if (block.timestamp > e.endTime) return "Ended";
        return "Inactive";
    }

    /**
     * @notice Transfer admin role to a new address.
     */
    function transferAdmin(address _newAdmin) external onlyAdmin {
        require(_newAdmin != address(0), "VotingSystem: invalid address");
        admin = _newAdmin;
    }
}
