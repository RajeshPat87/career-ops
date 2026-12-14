# Register the daily career-ops run (WSL) in Windows Task Scheduler - run once in PowerShell
$TaskName = "career-ops daily (Azure roles)"
$Distro   = "Ubuntu"
$WslUser  = "ajesh_atibandla"
Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
$a = New-ScheduledTaskAction -Execute "wsl.exe" -Argument "-d $Distro -u $WslUser -- bash -lc '~/bin/careerops-daily.sh'"
$t = New-ScheduledTaskTrigger -Daily -At 7:30AM          # before the 9:00 Naukri bot run
$s = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 2)
Register-ScheduledTask -TaskName $TaskName -Action $a -Trigger $t -Settings $s
Get-ScheduledTask -TaskName $TaskName
