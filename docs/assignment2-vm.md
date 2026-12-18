> Historical only. Decision 37 supersedes this proposal. Do not provision or run bootstrap commands.

# Dedicated execution VM proposal · OPS-01/02, JOB-01–03, SEC-02/03, QA-04/05

## Preflight on 16 December 2026

Read-only checks from WSL found Windows 11 Pro build 26300, i5-10310U with eight logical processors, 16,368,112 KiB usable RAM, 2,549,452 KiB free and 232,408,621,056 bytes free on C. HypervisorPresent was true. Win32_Processor returned false for both firmware virtualization and SLAT. An active hypervisor complicates capability reporting. Do not assume either a firmware problem or a successful full Hyper-V installation. New-VM and vmms were absent. WSL2 kernel 6.18.58.1 reported 7.6 GiB RAM, 4.5 GiB available, 5 GiB swap and 951 GiB virtual disk free, with no /dev/kvm. The virtual free disk figure exceeds the physical backing storage. This rules out relying on current WSL KVM. No change was made.

A second read-only check on the same date found 2,132,280 KiB free on Windows (about 2.03 GiB), 232,370,339,840 bytes free on C, 5.0 GiB available within WSL and 950 GiB free on the WSL virtual disk. Do not add WSL available RAM to host RAM. HypervisorPresent remained true, both processor flags remained false, and neither New-VM nor vmms was found. Docker Compose reported v5.8.1. Host memory is currently below the proposed startup budget. No VM, switch or host feature was created.

### Third check · provisioning blocked

Windows CIM reported 2,509,688 KiB available (2.39 GiB of 15.61 GiB), 232,561,459,200 bytes free on C, DEP available, same Pro build, CPU and active hypervisor. All seven Microsoft-Hyper-V features reported InstallState 2 (disabled). No vmms, New-VM, ISO or proposed guest directory. Firmware virtualization, SLAT and VM monitor extensions all reported false under the running hypervisor. [Intel](https://www.intel.com/content/www/us/en/products/sku/201892/intel-core-i510310u-processor-6m-cache-up-to-4-40-ghz/specifications.html) confirms VT-x and EPT hardware support. Full Hyper-V readiness remains unverified. WSL had 5.9 GiB available and no /dev/kvm.

Shortfall was 3.61 GiB. Save work and close only idle user apps normally. Grouped working sets from Get-Process included Chrome 1471 MiB, VS Code 1106 MiB (only unrelated windows), YouTube Music 861 MiB, WhatsApp 260 MiB and Edge 245 MiB. Shared pages and caches make actual recovery uncertain. Preserve the active session, WebView2, memory compression, security services, WSL, Docker and databases. Recheck after closing apps and again after reboot with the application workload running. Never start below budget.

Use one generation 2 Hyper-V guest running Ubuntu Server 24.04 LTS amd64. Budget 2 virtual CPUs, fixed 4 GiB RAM, 32 GiB dynamically expanding disk plus ISO, approximately 10–20 GiB initial storage including images (estimate). Use one execution slot initially. Free at least 6 GiB of Windows RAM before starting. Keep unrelated workloads running unless their owner stops them. No nested virtualization is needed. This is a **proposal**, with no VM, working transport or measured sandbox limits yet.

## Installation after one consolidated approval only

Requires local Windows administrator, a maintenance and reboot window, Hyper-V CPU prerequisites, unused switch names and subnet, a verified [Ubuntu Server ISO](https://releases.ubuntu.com/24.04/) at C:\ISO\ubuntu-server.iso and a trusted offline provisioning process. Match Get-FileHash against the signed SHA256SUMS for the exact ISO. After approval, download the [24.04.5 amd64 server ISO and signed checksums](https://releases.ubuntu.com/24.04/) (about 3.8 GB plus metadata). From WSL with the existing Ubuntu keyring, use a new directory and fail closed on signature or digest failure.

~~~bash
(
  set -eu
  mkdir /mnt/c/ISO
  cd /mnt/c/ISO
  iso=ubuntu-24.04.5-live-server-amd64.iso
  for file in SHA256SUMS SHA256SUMS.gpg "$iso"; do
    curl -fSLO "https://releases.ubuntu.com/24.04/$file"
  done
  gpgv --keyring /usr/share/keyrings/ubuntu-archive-keyring.gpg SHA256SUMS.gpg SHA256SUMS
  awk -v f="$iso" '$2==f || $2=="*"f' SHA256SUMS | sha256sum -c -
  mv -n "$iso" ubuntu-server.iso
)
~~~

If the directory already exists, stop and review existing files first. In elevated PowerShell record the initial features and check memory, routes and available switches.

~~~powershell
Get-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V-All
Get-CimInstance Win32_OperatingSystem | Format-List FreePhysicalMemory
Get-FileHash C:\ISO\ubuntu-server.iso -Algorithm SHA256
systeminfo.exe
Get-NetRoute -AddressFamily IPv4
if ((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory -lt 6291456) { throw 'Insufficient free RAM' }
if ((Get-PSDrive C).Free -lt 40GB) { throw 'Reserve 40 GiB for the guest and media' }
# Continue only after approval and review of prerequisites and existing feature state.
$change = Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V-All -All -NoRestart
$change.RestartNeeded
# Only during the approved window after saving work and quiescing workloads
# Restart-Computer
# Reboot manually during the approved window, then continue in elevated PowerShell.
Get-Service vmms
Get-VMHost
Get-VMSwitch
~~~

Plan for one Windows reboot and guest installer restarts. Rollback may need another Windows reboot. Confirm CPU support independently if systeminfo hides requirements. Check for overlapping VPN, WSL and Docker routes. Stop on prerequisite failure, a conflict, or missing Default Switch. Do not change firmware, disable VBS or repurpose another network. Use Default Switch for installation only. Use basic console, no drives, clipboard, enhanced session, guest file copy, host mounts or shared credentials.

~~~powershell
$ErrorActionPreference = 'Stop'
$n = 'CVRunnerA2'
$d = 'C:\CVRunnerA2'
New-Item -ItemType Directory -Path $d
New-VMSwitch -Name $n -SwitchType Internal
New-NetIPAddress -InterfaceAlias "vEthernet ($n)" -IPAddress 192.168.246.1 -PrefixLength 30
New-VM -Name $n -Generation 2 -MemoryStartupBytes 4GB -NewVHDPath "$d\runner.vhdx" -NewVHDSizeBytes 32GB -Path $d -SwitchName 'Default Switch'
Set-VMProcessor -VMName $n -Count 2
Set-VMMemory -VMName $n -DynamicMemoryEnabled $false
Set-VM -Name $n -AutomaticStartAction Nothing -AutomaticCheckpointsEnabled $false
$dvd = Add-VMDvdDrive -VMName $n -Path C:\ISO\ubuntu-server.iso -Passthru
Set-VMFirmware -VMName $n -EnableSecureBoot On -SecureBootTemplate MicrosoftUEFICertificateAuthority -FirstBootDevice $dvd
if ((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory -lt 6291456) { throw 'Insufficient free RAM' }
Start-VM $n
vmconnect.exe localhost $n
~~~

Install minimal Ubuntu to the new disk only. Create a guest-only administrator. Skip SSH, integrations and shared storage. Eject ISO at reboot via Set-VMDvdDrive -VMName CVRunnerA2 -Path $null. On the guest console install the dedicated Docker Engine using [Docker's Ubuntu instructions](https://docs.docker.com/engine/install/ubuntu/).

~~~bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=amd64 signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu noble stable" | sudo tee /etc/apt/sources.list.d/docker.list
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
sudo systemctl enable --now docker
sudo docker info --format '{{.CgroupVersion}} {{.CgroupDriver}}'
cat /sys/fs/cgroup/cgroup.controllers
sudo docker pull python@sha256:8113e7fe6bf6713f1db2c837e440008dee31fa8455f28f7cc9b087044436edba
sudo docker pull gcc@sha256:c74b2d34b775e6a1b14b13b1d41dc7233f62a18f7a6a4e139e0cf59eeab2e070
sudo docker pull node@sha256:987aaf3d2df4ec9686fff519d7a4f88b30843b1eed8576c14a045db49fcced96
sudo poweroff
~~~

These are candidate base images from [runner setup](runner-setup.md). Verify digests, scan, prebuild and smoke-test before use. The VM-local Unix socket grants guest root authority. Only the minimal trusted runner may control it. Never expose a daemon TCP API. Keep all application secrets and DB credentials off the VM.

~~~powershell
Connect-VMNetworkAdapter -VMName CVRunnerA2 -SwitchName CVRunnerA2
Get-VMNetworkAdapter -VMName CVRunnerA2 | Format-Table SwitchName,MacAddress
if ((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory -lt 6291456) { throw 'Insufficient free RAM' }
Start-VM CVRunnerA2
~~~

At the console confirm exactly one Ethernet interface. Configure its private IP with no default route or DNS. Example transient validation commands follow. Persist equivalent settings in the guest's existing Netplan configuration only after checking the interface name.

~~~bash
ip -br link
# Substitute the single guest Ethernet name if different.
sudo ip address add 192.168.246.2/30 dev eth0
sudo ip link set eth0 up
ip route
findmnt -t drvfs,9p,cifs
sudo ss -lntup
~~~

## Remaining gate

An internal switch includes the Windows host. Require guest inbound firewall default deny, no forwarding/NAT, and only port 9443 from 192.168.246.1. Restrict host inbound from the guest. Proposed route is a dedicated worker-only Compose network to a fixed host TCP relay to 192.168.246.2:9443 with end-to-end mutual TLS, pinned runner and worker identities, expiring single-use IDs and bounded messages. No general proxy. Only the runner's own transport key belongs in the guest. Routing from Docker Desktop, firewall rules, certificate provisioning and the narrow RPC service require implementation and validation before connecting. No API, browser or sandbox may reach that channel.

Reuse backend/src/execution/{judge,reference,worker,jobs}.ts and their leases. Send language, source, one current input via stdin and server-approved limits only. Enforce image and command allowlists. Compare externally. Test cgroup v2 cpu, memory and pids controllers, one CPU ceiling plus measured cumulative CPU budget, no swap, process cap 32, read-only root, non-root UID, dropped capabilities, no-new-privileges, seccomp, no network or host mounts, 16 MiB tmpfs, combined output 1 MiB and external deadline. Compile separately under 15 s wall, 10 s CPU, 512 MiB, 64 MiB tmpfs, 32 processes and the same output ceiling. Verify actual counters, denied connectivity, cleanup after timeout, daemon loss and cancellation, and cross-job isolation in all three languages using controlled fixtures. Fresh containers for every compile and case. Kill and remove on all paths. Retry platform faults with no student penalty. Keep the current gate closed until reviewed evidence exists.

**OPS-01 exception required.** This VM adds a hypervisor, ISO, elevated configuration, separate daemon and provisioning beyond Docker. Even a Compose-managed guest runner would require a prepared host. Obtain university acceptance or design and verify a compliant Docker-only alternative before claiming fresh-machine delivery.

## Rollback after approval

Power off in guest, confirm state Off and identify the exact new disk. Remove only the new VM and switch. Keep disk until explicitly cleared for disposal.

~~~powershell
Get-VM CVRunnerA2
Get-VMHardDiskDrive CVRunnerA2
Remove-VM -Name CVRunnerA2
Remove-VMSwitch -Name CVRunnerA2
# Only after data disposal approval
Remove-Item -LiteralPath C:\CVRunnerA2\runner.vhdx
# Only if originally disabled, with no other dependents and an approved reboot
Disable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V-All -NoRestart
~~~

Leave WSL, Virtual Machine Platform, Docker Desktop, existing disks and switches unchanged. See Microsoft [hardware prerequisites](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/host-hardware-requirements), [feature installation](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/install-hyper-v) and [VM creation](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/create-a-virtual-machine-in-hyper-v).
