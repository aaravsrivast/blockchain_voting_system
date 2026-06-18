const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("VotingSystem", function () {
  let votingSystem;
  let admin, voter1, voter2, voter3, stranger;
  let electionId;
  let startTime, endTime;

  beforeEach(async function () {
    [admin, voter1, voter2, voter3, stranger] = await ethers.getSigners();

    const VotingSystem = await ethers.getContractFactory("VotingSystem");
    votingSystem = await VotingSystem.deploy();
    await votingSystem.waitForDeployment();

    const now = await time.latest();
    startTime = now + 60;
    endTime = now + 3600;

    const tx = await votingSystem
      .connect(admin)
      .createElection("General Election 2026", "Annual election", startTime, endTime);
    await tx.wait();
    electionId = 0;
  });

  describe("Deployment", function () {
    it("Should set the deployer as admin", async function () {
      expect(await votingSystem.admin()).to.equal(admin.address);
    });

    it("Should start with zero elections", async function () {
      const fresh = await (await ethers.getContractFactory("VotingSystem")).deploy();
      expect(await fresh.electionCount()).to.equal(0);
    });
  });

  describe("Election Management", function () {
    it("Should create an election", async function () {
      const election = await votingSystem.getElection(electionId);
      expect(election.title).to.equal("General Election 2026");
      expect(election.isActive).to.be.false;
      expect(election.isEnded).to.be.false;
    });

    it("Should reject election creation by non-admin", async function () {
      const now = await time.latest();
      await expect(
        votingSystem
          .connect(stranger)
          .createElection("Fake", "desc", now + 100, now + 200)
      ).to.be.revertedWith("VotingSystem: caller is not admin");
    });

    it("Should reject invalid time range", async function () {
      const now = await time.latest();
      await expect(
        votingSystem
          .connect(admin)
          .createElection("Bad", "desc", now + 200, now + 100)
      ).to.be.revertedWith("VotingSystem: invalid time range");
    });

    it("Should emit ElectionCreated event", async function () {
      const now = await time.latest();
      await expect(
        votingSystem
          .connect(admin)
          .createElection("New Election", "desc", now + 100, now + 500)
      )
        .to.emit(votingSystem, "ElectionCreated")
        .withArgs(1, "New Election", now + 100, now + 500);
    });
  });

  describe("Candidate Management", function () {
    it("Should add candidates", async function () {
      await votingSystem.connect(admin).addCandidate(electionId, "Alice", "Party A");
      const candidate = await votingSystem.getCandidate(electionId, 0);
      expect(candidate.name).to.equal("Alice");
      expect(candidate.party).to.equal("Party A");
      expect(candidate.voteCount).to.equal(0);
    });

    it("Should emit CandidateAdded event", async function () {
      await expect(
        votingSystem.connect(admin).addCandidate(electionId, "Bob", "Party B")
      )
        .to.emit(votingSystem, "CandidateAdded")
        .withArgs(electionId, 0, "Bob", "Party B");
    });

    it("Should reject adding candidate after election starts", async function () {
      await votingSystem.connect(admin).addCandidate(electionId, "Alice", "Party A");
      await time.increaseTo(startTime);
      await votingSystem.connect(admin).startElection(electionId);

      await expect(
        votingSystem.connect(admin).addCandidate(electionId, "Bob", "Party B")
      ).to.be.revertedWith("VotingSystem: cannot add candidate after start");
    });
  });

  describe("Voter Registration", function () {
    it("Should register a voter", async function () {
      await votingSystem.connect(admin).registerVoter(electionId, voter1.address);
      expect(await votingSystem.isVoterRegistered(electionId, voter1.address)).to.be.true;
    });

    it("Should emit VoterRegistered event", async function () {
      await expect(
        votingSystem.connect(admin).registerVoter(electionId, voter1.address)
      )
        .to.emit(votingSystem, "VoterRegistered")
        .withArgs(electionId, voter1.address);
    });

    it("Should reject duplicate voter registration", async function () {
      await votingSystem.connect(admin).registerVoter(electionId, voter1.address);
      await expect(
        votingSystem.connect(admin).registerVoter(electionId, voter1.address)
      ).to.be.revertedWith("VotingSystem: voter already registered");
    });

    it("Should batch register voters", async function () {
      await votingSystem
        .connect(admin)
        .registerVotersBatch(electionId, [voter1.address, voter2.address, voter3.address]);

      expect(await votingSystem.isVoterRegistered(electionId, voter1.address)).to.be.true;
      expect(await votingSystem.isVoterRegistered(electionId, voter2.address)).to.be.true;
      expect(await votingSystem.isVoterRegistered(electionId, voter3.address)).to.be.true;
    });
  });

  describe("Election Lifecycle", function () {
    beforeEach(async function () {
      await votingSystem.connect(admin).addCandidate(electionId, "Alice", "Party A");
      await votingSystem.connect(admin).addCandidate(electionId, "Bob", "Party B");
      await votingSystem.connect(admin).registerVoter(electionId, voter1.address);
      await votingSystem.connect(admin).registerVoter(electionId, voter2.address);
    });

    it("Should start election", async function () {
      await time.increaseTo(startTime);
      await votingSystem.connect(admin).startElection(electionId);
      const election = await votingSystem.getElection(electionId);
      expect(election.isActive).to.be.true;
    });

    it("Should emit ElectionStarted event", async function () {
      await time.increaseTo(startTime);
      await expect(votingSystem.connect(admin).startElection(electionId))
        .to.emit(votingSystem, "ElectionStarted");
    });

    it("Should reject starting without candidates", async function () {
      const now = await time.latest();
      await votingSystem
        .connect(admin)
        .createElection("Empty", "desc", now + 100, now + 500);
      await time.increaseTo(now + 100);
      await expect(
        votingSystem.connect(admin).startElection(1)
      ).to.be.revertedWith("VotingSystem: no candidates");
    });

    it("Should end election", async function () {
      await time.increaseTo(startTime);
      await votingSystem.connect(admin).startElection(electionId);
      await votingSystem.connect(admin).endElection(electionId);
      const election = await votingSystem.getElection(electionId);
      expect(election.isEnded).to.be.true;
      expect(election.isActive).to.be.false;
    });
  });

  describe("Voting", function () {
    beforeEach(async function () {
      await votingSystem.connect(admin).addCandidate(electionId, "Alice", "Party A");
      await votingSystem.connect(admin).addCandidate(electionId, "Bob", "Party B");
      await votingSystem.connect(admin).registerVoter(electionId, voter1.address);
      await votingSystem.connect(admin).registerVoter(electionId, voter2.address);
      await time.increaseTo(startTime);
      await votingSystem.connect(admin).startElection(electionId);
    });

    it("Should allow registered voter to cast vote", async function () {
      await votingSystem.connect(voter1).castVote(electionId, 0);
      expect(await votingSystem.hasVoterVoted(electionId, voter1.address)).to.be.true;

      const candidate = await votingSystem.getCandidate(electionId, 0);
      expect(candidate.voteCount).to.equal(1);
    });

    it("Should emit VoteCast event", async function () {
      await expect(votingSystem.connect(voter1).castVote(electionId, 0))
        .to.emit(votingSystem, "VoteCast")
        .withArgs(electionId, voter1.address, 0);
    });

    it("Should prevent duplicate voting", async function () {
      await votingSystem.connect(voter1).castVote(electionId, 0);
      await expect(
        votingSystem.connect(voter1).castVote(electionId, 1)
      ).to.be.revertedWith("VotingSystem: already voted");
    });

    it("Should prevent unregistered voter from voting", async function () {
      await expect(
        votingSystem.connect(stranger).castVote(electionId, 0)
      ).to.be.revertedWith("VotingSystem: voter not registered");
    });

    it("Should prevent voting before election starts", async function () {
      const now = await time.latest();
      await votingSystem
        .connect(admin)
        .createElection("Future", "desc", now + 1000, now + 5000);
      await votingSystem.connect(admin).addCandidate(1, "X", "P");
      await votingSystem.connect(admin).registerVoter(1, voter3.address);

      await expect(
        votingSystem.connect(voter3).castVote(1, 0)
      ).to.be.revertedWith("VotingSystem: election is not active");
    });

    it("Should prevent voting after election ends", async function () {
      await votingSystem.connect(admin).endElection(electionId);
      await expect(
        votingSystem.connect(voter1).castVote(electionId, 0)
      ).to.be.revertedWith("VotingSystem: election is not active");
    });

    it("Should prevent voting after time expires", async function () {
      await time.increaseTo(endTime + 1);
      await expect(
        votingSystem.connect(voter1).castVote(electionId, 0)
      ).to.be.revertedWith("VotingSystem: election voting period ended");
    });

    it("Should prevent admin from voting if not registered", async function () {
      await expect(
        votingSystem.connect(admin).castVote(electionId, 0)
      ).to.be.revertedWith("VotingSystem: voter not registered");
    });

    it("Should track total votes correctly", async function () {
      await votingSystem.connect(voter1).castVote(electionId, 0);
      await votingSystem.connect(voter2).castVote(electionId, 1);

      const election = await votingSystem.getElection(electionId);
      expect(election.totalVotes).to.equal(2);

      const alice = await votingSystem.getCandidate(electionId, 0);
      const bob = await votingSystem.getCandidate(electionId, 1);
      expect(alice.voteCount).to.equal(1);
      expect(bob.voteCount).to.equal(1);
    });

    it("Should return voter choice", async function () {
      await votingSystem.connect(voter1).castVote(electionId, 1);
      expect(await votingSystem.getVoterChoice(electionId, voter1.address)).to.equal(1);
    });
  });

  describe("View Functions", function () {
    it("Should return election status", async function () {
      expect(await votingSystem.getElectionStatus(electionId)).to.equal("Scheduled");

      await votingSystem.connect(admin).addCandidate(electionId, "Alice", "A");
      await time.increaseTo(startTime);
      await votingSystem.connect(admin).startElection(electionId);
      expect(await votingSystem.getElectionStatus(electionId)).to.equal("Active");

      await votingSystem.connect(admin).endElection(electionId);
      expect(await votingSystem.getElectionStatus(electionId)).to.equal("Ended");
    });

    it("Should return all candidates", async function () {
      await votingSystem.connect(admin).addCandidate(electionId, "Alice", "A");
      await votingSystem.connect(admin).addCandidate(electionId, "Bob", "B");

      const candidates = await votingSystem.getAllCandidates(electionId);
      expect(candidates.length).to.equal(2);
      expect(candidates[0].name).to.equal("Alice");
      expect(candidates[1].name).to.equal("Bob");
    });
  });

  describe("Access Control", function () {
    it("Should allow admin transfer", async function () {
      await votingSystem.connect(admin).transferAdmin(voter1.address);
      expect(await votingSystem.admin()).to.equal(voter1.address);
    });

    it("Should reject admin transfer by non-admin", async function () {
      await expect(
        votingSystem.connect(stranger).transferAdmin(voter1.address)
      ).to.be.revertedWith("VotingSystem: caller is not admin");
    });
  });
});
