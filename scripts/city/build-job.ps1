# Start a waiting Node process. Release it only after the Windows job owns it.
# The kernel counts committed memory for the entire tree, including native allocations.
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.ComponentModel;

public static class CityBuildJob {
    // JOBOBJECT_EXTENDED_LIMIT_INFORMATION, 64-bit Windows ABI.
    [StructLayout(LayoutKind.Explicit, Size=144)]
    private struct Limits {
        [FieldOffset(16)] public uint Flags;
        [FieldOffset(120)] public ulong JobMemoryLimit;
        [FieldOffset(136)] public ulong PeakJobMemoryUsed;
    }
    [DllImport("kernel32.dll", SetLastError=true)]
    private static extern IntPtr CreateJobObject(IntPtr attributes, string name);
    [DllImport("kernel32.dll", SetLastError=true)]
    private static extern bool SetInformationJobObject(IntPtr job, int kind, ref Limits data, int length);
    [DllImport("kernel32.dll", SetLastError=true)]
    private static extern bool QueryInformationJobObject(IntPtr job, int kind, out Limits data, int length, IntPtr returned);
    [DllImport("kernel32.dll", SetLastError=true)]
    private static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
    [DllImport("kernel32.dll")]
    public static extern bool CloseHandle(IntPtr handle);

    private static void Check(bool success) {
        if (!success) throw new Win32Exception(Marshal.GetLastWin32Error());
    }
    public static IntPtr Open(ulong cap) {
        if (IntPtr.Size != 8) throw new PlatformNotSupportedException("64-bit PowerShell required");
        var job = CreateJobObject(IntPtr.Zero, null);
        Check(job != IntPtr.Zero);
        // JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE | JOB_OBJECT_LIMIT_JOB_MEMORY
        var limits = new Limits { Flags = 0x2000 | 0x200, JobMemoryLimit = cap };
        Check(SetInformationJobObject(job, 9, ref limits, Marshal.SizeOf(typeof(Limits))));
        return job;
    }
    public static void Attach(IntPtr job, IntPtr process) {
        Check(AssignProcessToJobObject(job, process));
    }
    public static ulong Peak(IntPtr job) {
        Limits limits;
        Check(QueryInformationJobObject(job, 9, out limits, Marshal.SizeOf(typeof(Limits)), IntPtr.Zero));
        return limits.PeakJobMemoryUsed;
    }
}
'@

# Tests and constrained machines may lower but never raise the cap.
$cap = 4096
if ($env:CITY_BUILD_LIMIT_MIB) {
    $cap = [int]$env:CITY_BUILD_LIMIT_MIB
    if ($cap -lt 256 -or $cap -gt 4096) { throw 'Expected CITY_BUILD_LIMIT_MIB in 256..4096' }
}
$job = [CityBuildJob]::Open($cap * 1MB)
$exitCode = 1
try {
    $info = New-Object System.Diagnostics.ProcessStartInfo
    $info.FileName = $env:CITY_NODE
    $info.Arguments = 'scripts/city/worker.mjs'
    $info.UseShellExecute = $false
    $info.RedirectStandardInput = $true
    $child = [System.Diagnostics.Process]::Start($info)
    try {
        [CityBuildJob]::Attach($job, $child.Handle)
        $child.StandardInput.WriteLine('start')
    } finally {
        $child.StandardInput.Close()
    }
    do {
        $done = $child.WaitForExit(100)
        $peak = [CityBuildJob]::Peak($job)
        if ($peak -ge $cap * 1MB * 0.875) {
            [Console]::Error.WriteLine('[city] Stopping build tree at 87.5% of the job limit')
            $exitCode = 137
            break
        }
        if ($done) { $exitCode = $child.ExitCode }
    } while (!$done)
    [Console]::Error.WriteLine(('[city] Peak job commit {0:F1} MiB, hard limit {1} MiB' -f ($peak / 1MB), $cap))
} finally {
    # Closing the only handle also terminates any remaining descendants.
    [void][CityBuildJob]::CloseHandle($job)
}
exit $exitCode
