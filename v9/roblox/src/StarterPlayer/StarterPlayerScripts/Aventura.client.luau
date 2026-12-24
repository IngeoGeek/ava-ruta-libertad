-- Interfaz móvil y de escritorio. No se requieren recursos en la nube.
local Players=game:GetService("Players")
local Run=game:GetService("RunService")
local Input=game:GetService("UserInputService")
local TextService=game:GetService("TextService")
local Remote=game:GetService("ReplicatedStorage"):WaitForChild("Expedicion")
local Stations=workspace:WaitForChild("Estaciones")
for j=1,16 do Stations:WaitForChild(string.format("P%02d",j)) end
local player=Players.LocalPlayer
local gui=player:WaitForChild("PlayerGui")
local navy=Color3.fromRGB(20,44,59)
local yellow=Color3.fromRGB(255,193,54)
local pale=Color3.fromRGB(235,242,238)
local white=Color3.fromRGB(255,250,235)
local wine=Color3.fromRGB(21,93,99)
local blue=Color3.fromRGB(34,102,146)
local green=Color3.fromRGB(168,229,188)
local ink=Color3.fromRGB(61,89,100)
local warm=Color3.fromRGB(255,235,183)
local title=Enum.Font.FredokaOne
local normal=Enum.Font.GothamMedium
local bold=Enum.Font.GothamBold
local function make(class,parent,props)
 local o=Instance.new(class)
 for k,v in pairs(props or {}) do o[k]=v end
 o.Parent=parent
 return o
end
local px=UDim2.fromOffset
local rel=UDim2.fromScale
local function round(o,r,b)
 make("UICorner",o,{CornerRadius=UDim.new(0,r)})
 if b then make("UIStroke",o,{Color=navy,Thickness=b,ApplyStrokeMode=Enum.ApplyStrokeMode.Border}) end
 return o
end
local function frame(parent,color,name)
 return make("Frame",parent,{Name=name or "Panel",BackgroundColor3=color,BorderSizePixel=0})
end
local function label(parent,str,size,font,color,center)
 return make("TextLabel",parent,{Text=str,TextColor3=color or navy,BackgroundTransparency=1,
  TextSize=size,Font=font or normal,TextWrapped=true,TextXAlignment=center and Enum.TextXAlignment.Center or Enum.TextXAlignment.Left,
  TextYAlignment=Enum.TextYAlignment.Center,BorderSizePixel=0})
end
local function button(parent,str,color,fn,font,size)
 local t=round(make("TextButton",parent,{Name="Accion",Text=str,Font=font or bold,TextSize=size or 16,
  TextWrapped=true,TextColor3=navy,BackgroundColor3=color,BorderSizePixel=0,AutoButtonColor=true}),13,2.4)
 t.Activated:Connect(fn)
 return t
end
local screen=make("ScreenGui",gui,{Name="RutaDeLaLibertad",ResetOnSpawn=false,DisplayOrder=12,ZIndexBehavior=Enum.ZIndexBehavior.Sibling})
local area=frame(screen,white,"Juego")
area.Size=rel(1,1);area.BackgroundTransparency=1
local hud=frame(area,white,"Indicadores");hud.BackgroundTransparency=1;hud.Size=rel(1,1)
local shade=frame(area,navy,"Velo");shade.BackgroundTransparency=.72;shade.Size=rel(1,1);shade.Active=true;shade.Visible=false
local panel=round(frame(shade,white,"Tarjeta"),21,3);panel.AnchorPoint=Vector2.new(.5,.5)
local tag=round(label(panel,"",13,bold,white,true),10);tag.BackgroundColor3=wine;tag.BackgroundTransparency=0
local scroll=make("ScrollingFrame",panel,{Name="Contenido",BackgroundTransparency=1,BorderSizePixel=0,
 ScrollBarThickness=4,ScrollBarImageColor3=ink,ScrollingDirection=Enum.ScrollingDirection.Y,CanvasSize=px(0,0)})
local hudBar=round(frame(hud,white,"Caso"),15,3)
local progress=label(hudBar,"",14,bold,navy,true)
local track=round(frame(hudBar,pale),4)
local fill=round(frame(track,yellow),4)
fill.Size=rel(0,1)
local targetBox=round(frame(hud,navy,"Rumbo"),14)
local targetText=label(targetBox,"",15,bold,white,true)
targetText.Size=UDim2.new(1,-12,1,0);targetText.Position=px(6,0)
local toast=round(label(area,"",15,bold,white,true),15)
toast.BackgroundColor3=navy;toast.BackgroundTransparency=0;toast.AnchorPoint=Vector2.new(.5,0);toast.Visible=false
local serial=0
local function say(message)
 serial+=1;local n=serial
 toast.Text=message;toast.Visible=true
 task.delay(2.8,function() if serial==n then toast.Visible=false end end)
end
local data=nil
local busy=false
local markers={}
local index=1
local selected=nil
local render
local state="game"
local page=1
local intro=false
local lastCam=nil
local function send(cmd,i)
 if busy or not data then return end
 busy=true
 local revision=data.revision
 Remote:FireServer(cmd,revision,i)
 task.delay(1.6,function()
  if busy and data and revision==data.revision then busy=false;Remote:FireServer("sync") end
 end)
end
local book=button(hud,"Libreta",warm,function()
 if not data then return end
 page=math.max(#data.pages,1);state="book";render()
end)
local guide=button(hud,"Guía",white,function() state="help";render() end)
local open=button(panel,"×",pale,function()state="game";render()end,title,24)
local read=button(panel,"Libreta",warm,function()page=math.max(#data.pages,1);state="book";render()end,bold,13)
local switch=button(hud,"Cambiar pista",white,function()
 if not data or #markers==0 then return end
 index=index%#markers+1
end,bold,14)
local act=button(hud,"Examinar",yellow,function()
 if selected then send("visit",selected.id)end
end,title,19)
local function place(o,x,y,w,h)
 o.Position=px(x,y);o.Size=px(w,h)
end
local function dimensions()
 local a=area.AbsoluteSize
 return math.max(240,math.floor(a.X)),math.max(195,math.floor(a.Y))
end
-- Cada investigación conserva su orden y número de pasos. Las piezas se revelan
-- localmente, sin interferir con el avance de los demás participantes.
local talleres=workspace:WaitForChild("Talleres")
local animations={}
local hand={}
local center=CFrame.new(38,6.81,-42.92)
for i,count in ipairs({3,4,4,4,3}) do
 local scene=talleres:WaitForChild("Reto"..i)
 animations[i]={}
 for k=1,count do
  local step=scene:WaitForChild("Paso"..k)
  animations[i][k]=step
 end
 if i==5 then
  for _,v in ipairs(scene:WaitForChild("Aguja"):GetChildren()) do
   if v:IsA("BasePart") then hand[v]=center:ToObjectSpace(v.CFrame) end
  end
 end
end
local active=nil
local function reveal(i,step)
 if not i then return end
 for j,g in ipairs(animations[i]) do
  for _,part in ipairs(g:GetChildren()) do
   if part:IsA("BasePart") then part.LocalTransparencyModifier=j<step and 0 or 1 end
  end
 end
end
local function updateStage(d)
 local id=d.phase=="mini" and d.game or nil
 if active~=id then reveal(active,99) end
 active=id
 if id then reveal(id,d.step) end
 local angle=0
 if id==5 then angle=({[1820]=114,[1821]=57,[1823]=0,[1851]=-57,[1852]=-114})[d.year] or 0 end
 for part,localFrame in pairs(hand) do
  part.CFrame=center*CFrame.Angles(0,0,math.rad(angle))*localFrame
 end
end
-- Posición, punto de interés y apertura de las escenas en la villa.
local views={
 home={Vector3.new(35,52,153),Vector3.new(-41,12.7,105),34},
 role={Vector3.new(-20.9,7.35,94.7),Vector3.new(-33.36,3.91,95.74),53},
 court={Vector3.new(2,8.4,-7),Vector3.new(0,5,-36),50},
 cofre={Vector3.new(-20.8,9.2,118),Vector3.new(-34,2.61,114),42},
 [1]={Vector3.new(15.5,10.8,118),Vector3.new(15.5,8.9,91.5),48},
 [2]={Vector3.new(-82.97,16.65,5.25),Vector3.new(-83,2.62,1.86),46},
 [3]={Vector3.new(72,26.1,59.1),Vector3.new(67,1.15,30),55},
 [4]={Vector3.new(68,14.9,21.15),Vector3.new(66.55,2.49,7),53},
 [5]={Vector3.new(40,8.2,-30.6),Vector3.new(38,5.74,-44),50},
}
local savedPosition=nil
local fromIntro=false
local function setcamera(d)
 local cam=workspace.CurrentCamera
 if not cam then return end
 local w,h=dimensions()
 local wide=w>=820 and w>h*1.1
 local key=nil
 if d.phase=="home" or d.phase=="role" then key=d.phase
 elseif d.phase=="mini" then key=d.game
 elseif d.phase=="again" then key=d.scene
 elseif d.phase=="object" and d.caseNo==1 then key="cofre"
 elseif d.caseNo==6 and d.phase~="walk" and d.phase~="brief" then key="court"
 end
 if key and views[key] then
  if not intro then
   lastCam=cam.FieldOfView
   savedPosition=cam.CFrame
   fromIntro=key=="home" or key=="role"
  end
  if key=="home" then fromIntro=true end
  intro=true
  local shot=views[key]
  local from,aim,fov=shot[1],shot[2],shot[3]
  local tall=h>=565 and w/h<1.1
  local dist=(from-aim).Magnitude
  if tall then
   fov=math.min(96,math.deg(2*math.atan(math.tan(math.rad(fov/2))*math.max(2.85,1/(w/h)))))
  elseif wide and w/h<1.66 then
   fov=math.deg(2*math.atan(math.tan(math.rad(fov/2))*1.66/(w/h)))
  end
  local height=2*dist*math.tan(math.rad(fov*.5))
  local x=wide and height*(w/h)*.224 or 0
  local tilt=tall and -math.atan(.64*math.tan(math.rad(fov*.5))) or 0
  cam.CameraType=Enum.CameraType.Scriptable
  cam.FieldOfView=fov
  if tall then
   cam.CFrame=CFrame.lookAt(from,aim)*CFrame.Angles(tilt,0,0)
  else
   cam.CFrame=CFrame.lookAt(from,aim)*CFrame.new(x,0,0)
  end
  cam.Focus=CFrame.new(aim)
 elseif intro then
  intro=false
  cam.FieldOfView=lastCam or 70
  local ch=player.Character
  local hum=ch and ch:FindFirstChildOfClass("Humanoid")
  if hum then cam.CameraSubject=hum end
  cam.CameraType=Enum.CameraType.Custom
  local hr=ch and ch:FindFirstChild("HumanoidRootPart")
  if hr and fromIntro then
   cam.CFrame=CFrame.lookAt(hr.Position+Vector3.new(15,8,3.4),hr.Position+Vector3.new(0,1,0))
  elseif savedPosition then cam.CFrame=savedPosition end
 end
end
local function removeMarkers()
 for _,v in ipairs(markers) do v.gui:Destroy();v.pads:Destroy() end
 table.clear(markers);index=1;selected=nil;act.Visible=false
end
local function addMarkers()
 removeMarkers()
 for j,t in ipairs(data.targets) do
  local a=Stations:FindFirstChild(string.format("P%02d",t.id))
  if a then
   local pads=make("Folder",workspace,{Name="Señal de investigación"})
   local floor=t.id==1 and .21 or (t.id==3 and .30 or .22)
   for layer,color in ipairs({navy,Color3.fromRGB(21,125,171),warm}) do
    local radius=8.7-(layer-1)*.65
    make("Part",pads,{Shape=Enum.PartType.Cylinder,Name="Círculo",Anchored=true,CanCollide=false,CanQuery=false,CanTouch=false,
     CastShadow=false,Size=Vector3.new(.06,radius,radius),Material=Enum.Material.SmoothPlastic,Color=color,
     CFrame=CFrame.new(a.Position.X,floor+layer*.02,a.Position.Z)*CFrame.Angles(0,0,math.pi/2)})
   end
   local bill=make("BillboardGui",gui,{Name="Pista",Adornee=a,Size=px(138,84),StudsOffsetWorldSpace=Vector3.new(0,6,0),AlwaysOnTop=true,LightInfluence=0,MaxDistance=400,Active=true})
   local badge=button(bill,t.id==16 and "★" or tostring((t.id-1)%3+1),yellow,function()
    index=j
    local hr=player.Character and player.Character:FindFirstChild("HumanoidRootPart")
    if hr and (hr.Position-a.Position).Magnitude<=13.5 then send("visit",t.id) else say("Sigue la señal de "..t.name..".") end
   end,title,22)
   place(badge,48,4,42,39)
   local detail=round(label(bill,t.name,12,bold,white,true),9)
   detail.BackgroundTransparency=.08;detail.BackgroundColor3=navy
   place(detail,2,50,134,31)
   table.insert(markers,{part=a,pads=pads,id=t.id,name=t.name,gui=bill,badge=badge,detail=detail})
  end
 end
end
local function miniStrip(panel,w,y,d)
 local h=68
 local sky=round(frame(panel,Color3.fromRGB(144,210,245)),12)
 place(sky,7,y,w-14,h)
 local floor=round(frame(sky,Color3.fromRGB(23,141,179)),10);place(floor,0,38,w-14,30)
 local n=d.steps;local span=(w-36)/n
 if d.game==2 then sky.BackgroundColor3=warm;floor.BackgroundColor3=Color3.fromRGB(187,121,63)
 elseif d.game==5 then sky.BackgroundColor3=wine;floor.BackgroundColor3=navy end
 for j=1,n do
  local x=11+(j-1)*span
  local col=j<d.step and green or j==d.step and yellow or white
  if d.game==1 then
   place(frame(sky,navy),x+5,6,3,48)
   local banner=round(label(sky,j<d.step and "✓" or tostring(j),16,title,navy,true),5,2)
   banner.BackgroundTransparency=0;banner.BackgroundColor3=col
   place(banner,x+7,7,span-13,26)
  elseif d.game==2 then
   local sheet=round(frame(sky,white),5,2)
   place(sheet,x+3,7,span-7,49)
   for ri=1,3 do place(frame(sheet,ink),7,ri*6,span-22-(ri==3 and 7 or 0),2) end
   local stamp=round(label(sheet,j<d.step and "✓" or tostring(j),14,title,navy,true),13,2)
   stamp.BackgroundTransparency=0;stamp.BackgroundColor3=col;place(stamp,(span-31)/2,24,24,24)
  elseif d.game==4 then
   local raft=round(frame(sky,Color3.fromRGB(154,82,42)),5,2)
   place(raft,x+2,40,span-6,10)
   local parcel=round(label(sky,j<d.step and "✓" or tostring(j),16,title,navy,true),5,2)
   parcel.BackgroundTransparency=0;parcel.BackgroundColor3=col;place(parcel,x+(span-33)/2,10,31,30)
  elseif d.game==3 then
   local plank=round(frame(sky,j<d.step and Color3.fromRGB(175,112,62) or col),5,2)
   place(plank,x,29,span-4,17)
   if j==d.step then local pin=label(sky,"▼",17,bold,navy,true);place(pin,x,2,span-4,24)end
  else
   local tile=round(label(sky,j<d.step and "✓" or (d.game==5 and j==d.step and tostring(d.year) or tostring(j)),15,title,navy,true),15,2)
   tile.BackgroundColor3=col;tile.BackgroundTransparency=0;place(tile,x,15,span-6,38)
  end
 end
 return y+h+10
end
local function drawModal(d,isBook)
 scroll:ClearAllChildren()
 local w,h=dimensions()
 local home=d.phase=="home"
 local wide=w>=820 and w>h*1.1
 local width=math.max(220,math.min(w-24,wide and math.min(526,math.floor(w*.45)) or 540))
 local cw=width-24
 local compact=width<390 or h<490
 local fs=compact and 15 or 17
 local y=4
 local function line(text,size,font,color,bg,center)
  local room=math.max(90,cw-40)
  local ht=math.ceil(TextService:GetTextSize(text,size,font,Vector2.new(room,3000)).Y*1.14)+10
  local t=label(scroll,text,size,font,color,center)
  if bg then
   round(t,10);t.BackgroundTransparency=0;t.BackgroundColor3=bg
   ht+=10
   make("UIPadding",t,{PaddingLeft=UDim.new(0,9),PaddingRight=UDim.new(0,9)})
  end
  place(t,7,y,cw-16,ht)
  y+=ht+6
 end
 local function action(text,color,fn,locked,primary)
  local size=primary and 19 or fs
  local font=primary and title or bold
  local needed=TextService:GetTextSize(text,size,font,Vector2.new(cw-56,2000))
  local ht=math.max(45,math.ceil(needed.Y*1.15)+19)
  local b=button(scroll,text,color,fn,font,size)
  place(b,8,y,cw-20,ht)
  make("UIPadding",b,{PaddingLeft=UDim.new(0,8),PaddingRight=UDim.new(0,8)})
  if locked then b.Active=false;b.Selectable=false;b.AutoButtonColor=false end
  y+=ht+11
 end
 local hasBook=not isBook and #data.pages>0 and d.phase~="done"
 tag.Text=d.tag
 tag.TextSize=compact and 11 or 13
 place(tag,14,12,width-(isBook and 73 or hasBook and 109 or 28),38)
 open.Visible=isBook;read.Visible=hasBook
 place(open,width-52,12,38,38)
 place(read,width-86,12,72,38)
 line(d.heading,home and (compact and 29 or 36) or (compact and 23 or 27),title,navy,nil,home)
 if d.body~="" then line(d.body,fs,normal,navy,nil,false) end
 if d.game then y=miniStrip(scroll,cw,y,d) end
 if d.feedback and d.feedback~="" then line(d.feedback,fs,bold,navy,warm,false) end
 if isBook then
  if state=="book" and #data.pages>1 then
   action("‹  Prueba anterior",pale,function()page=(page-2)%#data.pages+1;render()end)
   action("Prueba siguiente  ›",pale,function()page=page%#data.pages+1;render()end)
  elseif state=="help" then
   action("Volver al muelle",pale,function()state="game";send("dock",1)end)
  end
  action("Continuar",yellow,function()state="game";render()end,false,true)
 else
  local testing=d.phase=="pre" or d.phase=="post"
  for i,str in ipairs(d.opts) do
   local used=d.used and d.used[i]
   local primary=#d.opts==1 or i==1 and (home or d.phase=="done") or d.game==5 and i==3
   local color=used and green or primary and yellow or d.game==3 and warm or pale
   local numbered=testing or d.phase=="link" or d.phase=="conclude" or d.phase=="hearing"
   local text=numbered and string.char(64+i).."    "..str or str
   action(text,color,function()
    if used or state~="game" or data~=d then return end
    send("choose",i)
   end,used,primary)
  end
 end
 local tall=h>=565 and w/h<1.1 and not isBook and (home or d.phase=="role" or d.phase=="mini" or d.phase=="again" or d.phase=="hearing" or d.phase=="object" and d.caseNo==1)
 local height=math.min(tall and math.floor(h*.637) or h-22,y+70)
 panel.Size=px(width,height)
 panel.Position=tall and rel(.5,1-(height/2+12)/h) or rel(wide and .73 or .5,.5)
 shade.BackgroundTransparency=(wide or tall) and .92 or .68
 place(scroll,12,58,cw,height-68)
 scroll.CanvasSize=px(0,y+1);scroll.CanvasPosition=Vector2.zero
end
render=function()
 if not data then return end
 local w,h=dimensions()
 local d=data
 local exploring=d.phase=="search" or d.phase=="walk"
 local playing=exploring and state=="game"
 hud.Visible=playing;shade.Visible=not playing
 for _,o in ipairs(markers) do o.gui.Enabled=playing end
 updateStage(d)
 setcamera(d)
 if state=="book" then
  local a=d.pages[page]
  drawModal({tag="LIBRETA   •   "..(a and page or 0).." / "..#d.pages,heading=a and a.title or "Mis pruebas",
   body=a and a.body or "Tu libreta está vacía. Acércate a una señal dorada y guarda tu primera prueba."},true)
 elseif state=="help" then
  drawModal({tag="KUNTUR   •   GUÍA",heading=d.heading,body="Camina con WASD o con el control táctil. Sigue el número dorado. Si no lo ves, gira la cámara siguiendo la flecha. Junto al objeto pulsa E o Examinar.\n\nUsa Cambiar pista para elegir otra. Una señal azul indica que alguien del grupo ya llegó. Investiga por tu cuenta antes de decidir.\n\nTu oficio es "..d.role..". El recorrido se guarda mientras estés en esta partida."},true)
 elseif not exploring then drawModal(d,false)
 else
  local barW=math.min(560,w-18)
  local l=(w-barW)*.5
  place(hudBar,l,6,barW,54)
  place(progress,4,0,barW-150,39)
  progress.Text="Caso "..d.caseNo.." / 6   •   "..d.total.."/15   •   "..d.xp.." XP"
  progress.TextSize=w<430 and 12 or 15
  place(track,10,41,barW-20,7)
  fill.Size=rel(d.xp/5000,1)
  place(book,l+barW-142,10,78,34)
  place(guide,l+barW-58,10,51,34)
  place(targetBox,l,68,barW,38)
  targetText.Text=d.body
  targetText.TextSize=w<430 and 13 or 15
  place(switch,(w-138)/2,112,138,37)
  switch.Visible=#markers>1
  place(act,(w-178)/2,math.max(152,h-82),178,49)
 end
 place(toast,w/2,math.floor(h*.32),math.min(w-24,440),57)
end
local function markerFrame()
 if not hud.Visible or state~="game" or not data then return end
 local ch=player.Character
 local hr=ch and ch:FindFirstChild("HumanoidRootPart")
 local cam=workspace.CurrentCamera
 if not hr or not cam then return end
 local near=nil
 local closest=13.6
 for k,o in ipairs(markers) do
  local dist=(hr.Position-o.part.Position).Magnitude
  if dist<closest then closest=dist;near=o end
  o.gui.StudsOffsetWorldSpace=Vector3.new(0,5.7+math.sin(os.clock()*2.3+k)*.37,0)
  o.detail.Visible=k==index or dist<15
  o.badge.BackgroundColor3=o.signal and Color3.fromRGB(138,208,255) or (k==index and yellow or white)
 end
 selected=near
 act.Visible=near~=nil
 local obj=near or markers[index]
 if obj then
  local diff=obj.part.Position-hr.Position
  local look=cam.CFrame.LookVector
  local v=Vector3.new(look.X,0,look.Z)
  if v.Magnitude<.0001 then v=Vector3.new(0,0,-1) end
  local a=math.atan2(diff:Dot(cam.CFrame.RightVector),diff:Dot(v.Unit))
  local arrow=({"↑","↗","→","↘","↓","↙","←","↖"})[math.floor(a*4/math.pi+.5)%8+1]
  targetText.Text=near and ("Aquí  •  "..obj.name) or (arrow.."    "..obj.name.."    ·    "..math.floor(diff.Magnitude).." pasos")
 end
end
local function refresh(dataIn)
 data=dataIn;busy=false;state="game";toast.Visible=false
 addMarkers();render()
end
Remote.OnClientEvent:Connect(function(kind,x)
 if kind=="view" then refresh(x)
 elseif kind=="near" then busy=false;say("Acércate un poco más para investigar.")
 elseif kind=="signal" then
  for _,v in ipairs(markers) do
   if v.id==x then v.signal=true;say("Otro investigador llegó a "..v.name..".") end
  end
 end
end)
Input.InputBegan:Connect(function(key,processed)
 if processed or not data then return end
 if key.KeyCode==Enum.KeyCode.E and selected and hud.Visible then send("visit",selected.id) end
 if key.KeyCode==Enum.KeyCode.B and (#data.pages>0 or hud.Visible) then state=state=="book" and "game" or "book";page=math.max(#data.pages,1);render() end
end)
area:GetPropertyChangedSignal("AbsoluteSize"):Connect(function()task.defer(render)end)
player.CharacterAdded:Connect(function()task.wait(.7);Remote:FireServer("sync")end)
Run.RenderStepped:Connect(markerFrame)
hud.Visible=false
repeat Remote:FireServer("sync");task.wait(1.5) until data
