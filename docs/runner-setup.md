> Historical only. Decision 37 supersedes this proposal. Do not provision or run bootstrap commands.

# Assignment 2 runner preflight

2026-12-16. OPS-01/02, SEC-02/03, JOB-01–03, QA-04/05. Proposed setup only. No execution authorization follows from package installation.

Ubuntu 26.04.1 x86_64, WSL2 kernel 6.18.58.1, systemd 259.5-0ubuntu3.4 running on the host. The Codex sandbox masks PID 1. Host `unshare --user --map-root-user true` succeeded. Both cgroup v2 controller files under user@1000.service include cpu, memory and pids. This proves nothing about a new user or effective container enforcement. Both subordinate files have mariam 100000–165535. cvrunner, dockerd, newuidmap, rootlesskit and slirp4netns were absent. Desktop owns the default socket. Preserve it.

## Approved batch, blocked on WSL isolation

Host checks on 2026-12-16 found /mnt/c mode 0777 and /init mode 0755. A locked account alone cannot meet the isolation requirement. Do not provision on this host pending an isolation decision. A service namespace alone leaves other account processes outside its boundary. No host-wide settings may be relaxed. Interactive sudo is required.

On a compatible isolated Ubuntu host, review [bootstrap](../infra/runner-bootstrap.sh) and run from the repository root as Mariam only after approving the host boundary.

```bash
bash infra/runner-bootstrap.sh
```

The script stops on these WSL paths before modifying anything. It pins Docker static and rootless extras 29.10.2 SHA-256 from the official HTTPS sidecars, checks executable versions and requires signed APT metadata. APT simulation on this host selected uidmap and libsubid5 1:4.17.4-2ubuntu3.1, slirp4netns 1.3.3-1 and libslirp0 4.9.1-1ubuntu1.1. Reject any other install plan. No archive download, actual install, user creation, delegation or service verification has occurred here. Existing subuid and subgid both reserve 100000–165535. Bootstrap checks allocations after useradd. Never start a service on a failed check.

Rollback only for resources newly created by this script, after checking no processes or data depend on them. Run `sudo userdel cvrunner` without removing the home, check both subordinate files for leftover allocations, and quarantine the binaries with `sudo mv -T /opt/cv-docker-29.10.2 /opt/cv-docker-29.10.2.disabled` only if the destination is absent. Review `apt-get -s remove uidmap slirp4netns libsubid5 libslirp0` before using `sudo apt-get remove uidmap slirp4netns libsubid5 libslirp0` only if all four were newly installed and no unrelated removals would occur. Preserve Desktop, volumes and private configuration.

Official Docker Hub manifests resolved via docker buildx imagetools inspect. SHA-256 for linux/amd64 follows. Redis Compose pins the parent index. No pulls, scans or runtime compatibility checks yet.

```text
redis:8-alpine 784c64a831a6005c2f37c2a3442beb9713360aa91f4c8c89e85af2a0e8428c1d
python:3.14-slim-bookworm 8113e7fe6bf6713f1db2c837e440008dee31fa8455f28f7cc9b087044436edba
gcc:15-bookworm c74b2d34b775e6a1b14b13b1d41dc7233f62a18f7a6a4e139e0cf59eeab2e070
node:24-bookworm-slim 987aaf3d2df4ec9686fff519d7a4f88b30843b1eed8576c14a045db49fcced96
```

Proposed systemd boundary requires a dedicated user manager with delegated cpu memory pids, aggregate limits, isolated mount namespace masking /mnt, /home/mariam, /run/docker.sock and /init, blocked WSL interop and denied application network access. Validate with probes inside the service. Keep the user service PATH restricted to the pinned directory and /usr/bin:/bin. Use dockerd-rootless.sh with explicit unix:///run/user/UID/cv/docker.sock inside a 0700 directory and data root /home/cvrunner/.local/share/cv-docker. No TCP listener. Stage images with controlled registry access before blocking egress. Record resolved digests and scan them before use.

## Verification gate

Verify rootless security options, systemd driver and cgroup v2 on the explicit socket. Inspect child cpu.max, memory.max, memory.swap.max and pids.max and test actual enforcement including aggregate CPU time, wall deadline, OOM and bounded output. Use fresh non-root containers, no network, no capabilities, no new privileges, seccomp, read-only root, bounded tmpfs and shared memory, no host mounts, no credentials and disabled Docker logging. Apply limits during compilation too. Only source and current stdin may enter. Compare outside. Verify kill and removal on success, fault, cancellation and restart. Test denial of host, sibling, socket, metadata and application access. Stop on any failed control.

Only a minimal runner may control the private daemon. Socket compromise grants its account's authority. Keep workers on a narrow authenticated request interface. A WSL host service alone falls short of OPS-01. For Docker-only delivery validate a Compose-managed isolated Linux VM with its own kernel and daemon, preloaded pinned images and private worker channel, without Desktop socket sharing or privileged nesting. VM support and performance remain unverified. If infeasible review self-hosted Judge0 and Piston before any architecture change.

## Docker Desktop prototype check · 17 December 2026

OPS-01, SEC-02/03, JOB-02. On the controlled development host with the three exact runner/docker.ts pins cached, run `backend/node_modules/.bin/tsc -p runner` and `node runner/check.ts` from the repository root. Only the trusted runner controls Docker. Each stage removes its own container. Docker Desktop control grants broad access to the shared daemon. Keep the web process isolated from that interface. The first successful check covered three echo programs, Python restrictions and resource failures, and a C++ compilation failure. This evidence does not certify arbitrary hostile submissions or worker integration.

Run `node runner/verdicts.ts` after the smoke checks. QA-04/05 evidence covers eight verdicts across the language set, including a simulated invalid worker request, and a two-case reference fixture. The extended Python probe bounds child creation and disk writes, checks network denial and verifies a fresh workspace. The memory metric uses cgroup v2 memory.peak reported by the in-container shell and is advisory. The host checks Docker OOM state independently. Timing includes startup. The reference worker factory wires the existing BullMQ pool to the Docker adapter with concurrency one. It is not started by Compose. Live queue verification, full per-language coverage and recovery testing remain open. Decision 37 still limits use to controlled team demos.
