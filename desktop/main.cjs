'use strict';
const {app,BrowserWindow,Menu,session}=require('electron');
const path=require('node:path');
app.whenReady().then(()=>{
 session.defaultSession.setPermissionRequestHandler((_wc,permission,reply)=>reply(permission==='fullscreen'));
 const win=new BrowserWindow({width:1440,height:950,minWidth:720,minHeight:520,icon:path.join(__dirname,'app','icon.ico'),backgroundColor:'#06090f',title:'Natal em ASCII',autoHideMenuBar:true,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true}});
 Menu.setApplicationMenu(null);win.loadFile(path.join(__dirname,'app','index.html'));
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('file://'))e.preventDefault()});
 win.webContents.on('before-input-event',(e,input)=>{if(input.type==='keyDown'&&input.key==='F11'){e.preventDefault();win.setFullScreen(!win.isFullScreen())}});
});
app.on('window-all-closed',()=>app.quit());
