-- Solo se conserva el avance mientras el jugador está en este servidor.
local Players=game:GetService("Players")
local Remote=game:GetService("ReplicatedStorage"):WaitForChild("Expedicion")
local Puntos=workspace:WaitForChild("Estaciones")
local R=require(script.Parent:WaitForChild("Reglas"))
local sessions={}
local function location(n)
 return Puntos:FindFirstChild(string.format("P%02d",n))
end
local function setup(pl)
 if sessions[pl] then return sessions[pl] end
 local a={s=R.new(),last=0}
 sessions[pl]=a
 return a
end
local function push(pl,a)
 local s=a.s
 local data=R.view(s)
 pl:SetAttribute("Pistas",s.total)
 pl:SetAttribute("Casos",(s.phase=="done" or s.phase=="review" or s.phase=="confirm") and 6 or s.m-1+(s.phase=="seal" and 1 or 0))
 pl:SetAttribute("Experiencia",data.xp)
 Remote:FireClient(pl,"view",data)
end
Players.PlayerAdded:Connect(setup)
Players.PlayerRemoving:Connect(function(pl) sessions[pl]=nil end)
for _,pl in ipairs(Players:GetPlayers()) do setup(pl) end
Remote.OnServerEvent:Connect(function(pl,cmd,rev,n)
 local a=setup(pl)
 local now=os.clock()
 if now-a.last<.06 and cmd~="sync" then return end
 if cmd=="sync" and a.synced and now-a.synced<.55 then return end
 a.last=now
 if cmd=="sync" then a.synced=now;push(pl,a);return end
 local s=a.s
 if rev~=s.revision then push(pl,a);return end
 if typeof(n)~="number" or n%1~=0 or n<1 or n>16 then return end
 local changed=false
 if cmd=="choose" then
  changed=R.pick(s,n)
 elseif cmd=="visit" then
  local point=location(n)
  local root=pl.Character and pl.Character:FindFirstChild("HumanoidRootPart")
  if point and root and (point.Position-root.Position).Magnitude<=15 then
   changed=R.examine(s,n)
   if changed and n<16 then
    for mate,other in pairs(sessions) do
     if mate~=pl and table.find(R.targets(other.s),n) then Remote:FireClient(mate,"signal",n) end
    end
   end
  else Remote:FireClient(pl,"near",0) end
 elseif cmd=="dock" then
  if pl.Character and (s.phase=="search" or s.phase=="walk") then
   pl.Character:PivotTo(CFrame.new(-2,5,105))
  end
 end
 if changed then
  s.revision+=1
  if s.phase=="home" and pl.Character then pl.Character:PivotTo(CFrame.new(-2,5,105)) end
 end
 push(pl,a)
end)
-- Si alguien cae al mar vuelve al desembarcadero, sin perder evidencias.
task.spawn(function()
 while task.wait(1) do
  for pl,a in pairs(sessions) do
   local ch=pl.Character
   local hr=ch and ch:FindFirstChild("HumanoidRootPart")
   if hr and (hr.Position.Y < 1.2 or math.abs(hr.Position.X)>140 or hr.Position.Z>132 or hr.Position.Z< -92) then
    local pos=hr.Position
    if pos.Y < -5 or pos.Z>87 or pos.X< -130 or pos.X>136 or pos.Z< -90 then
     ch:PivotTo(CFrame.new(-2,5,105))
    end
   end
  end
 end
end)
