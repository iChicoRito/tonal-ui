// sounds-free.js — recipes and loudness gains for the free sounds only (listed in tier.json).
// Premium recipes and the composer live in the private sounds-premium folder and are never bundled.
import {
  hu, jt, noiseBuf, env, tone, nz, modal, strike, mar, wood, glass, bell, kal, tick, thump, tri, th, tk, NT, N, sn, tr2, S, Ch, gl, sw, cr, air, rep, pluck, steel, drum, ep, bowl, orb, vox, pad, grains, PENT, sparkle, chatter, riser, sq, saw, settings, SOUNDS, addSounds, begin, setForce, strikeBank
} from "./engine-core.js";

const rows = {
  cta: [
    ["primary","Primary press","Soft thock","Main buttons","ti-hand-click",()=>{th(0,.35,200);tk(0,.18,3500);mar(1046,.005,.1,.15);}],
    ["secondary","Secondary tap","Light tick","Secondary or ghost buttons","ti-pointer",()=>{tk(0,.22,4000);tone(1600,.03,{v:.06,rev:0});}],
    ["submit","Submit","Rising fifth","Submitting a form","ti-arrow-right",()=>{mar(784);mar(1175,.07);}],
    ["confirm","Confirm","Clean bell","Confirm dialogs","ti-check",()=>{tk(0,.15);bell(1318,.01,.13,.6);}],
    ["add-to-cart","Add to cart","Drop and chime","Adding items","ti-shopping-cart",()=>{th(0,.25,240);mar(988,.02,.18);mar(1318,.1,.16);}],
    ["send","Send","Air and spark","Sending a message","ti-send",()=>{nz(.22,{v:.35,hz:500,to:3500,q:1.8,swell:1});mar(1568,.18,.1,.2);}],
    ["like","Like","Bouncy pop","Likes and reactions","ti-heart",()=>{tone(320,.09,{to:780,v:.3,lp:2500});mar(1568,.06,.08,.18);}],
    ["download","Download","Falling triad","Starting a download","ti-download",()=>{mar(1046,0,.16);mar(784,.07,.16);mar(523,.14,.18,.4);}],
    ["purchase","Purchase","Bright chord","Completed checkout","ti-receipt",()=>[523,659,784,1046].forEach((f,i)=>bell(f,i*.07,.1,1.1))],
    ["cancel","Cancel","Soft step down","Cancel or back","ti-arrow-back-up",()=>{mar(659,0,.16);mar(494,.08,.16,.35);}],
    ["publish","Publish","Open fifth chord","Going live with content","ti-world",()=>{tk(0,.15);Ch(bell,"C5 G5 E6",.1,1);}],
    ["save-draft","Save draft","Wood settle","Saving without publishing","ti-file",()=>{th(0,.2,200);S(wood,"G5 D6",.06);}],
    ["sign-up","Sign up","Major arpeggio","Account created","ti-user-plus",()=>S(mar,"C6 E6 G6",.06)],
    ["log-in","Log in","Kalimba lift","Successful sign in","ti-login",()=>S(kal,"G5 D6",.08)],
    ["log-out","Log out","Kalimba settle","Signing out","ti-logout",()=>S(kal,"D6 G5",.08)],
    ["continue","Continue","Woody step up","Next step in a flow","ti-chevron-right",()=>S(wood,"E6 A6",.05)],
    ["back","Back","Woody step down","Previous step","ti-chevron-left",()=>S(wood,"A6 E6",.05)],
    ["next","Next","Single nudge","Pagination and wizards","ti-arrow-right",()=>{tk(0,.14);mar(N("D6"),0,.16,.18);}],
    ["finish","Finish","Run to the top","Completing onboarding","ti-flag",()=>{S(mar,"G5 C6 E6 G6",.055);bell(N("C7"),.24,.06,.8);}],
    ["start-trial","Start trial","Open glass","Starting a free trial","ti-rocket",()=>Ch(glass,"E6 B6",.1,1)],
    ["upgrade","Upgrade","Bright lift","Upgrading a plan","ti-sparkles",()=>{sw(.25,600,4000,.15);S(bell,"C6 G6",.09,.12,1,.08);}],
    ["subscribe","Subscribe","Rising octave","Subscribing to updates","ti-bell-plus",()=>S(mar,"A5 E6 A6",.07)],
    ["unsubscribe","Unsubscribe","Quiet fall","Opting out","ti-bell-minus",()=>S(mar,"A6 E6",.08,.14)],
    ["follow","Follow","Pop and ping","Following a person","ti-user-check",()=>{gl(400,900,.08,.25);mar(N("A6"),.06,.1,.18);}],
    ["unfollow","Unfollow","Soft drop","Unfollowing","ti-user-minus",()=>gl(800,380,.1,.2)],
    ["share","Share","Air and kalimba","Opening share options","ti-share",()=>{sw(.16,900,3800,.22);kal(N("E6"),.1,.14,.4);}],
    ["bookmark","Bookmark","Wood snap","Saving for later","ti-bookmark",()=>{tk(0,.18);wood(N("C6"),.01,.2,.15);}],
    ["unbookmark","Unbookmark","Lower snap","Removing a bookmark","ti-bookmark-off",()=>{tk(0,.16);wood(N("G5"),.01,.18,.12);}],
    ["upload","Upload","Lift off","Starting an upload","ti-upload",()=>{S(sn,"C6 G6 C7",.06,.14,.2);air(.2,2500,.08);}],
    ["export","Export","Bright pair","Exporting files","ti-file-export",()=>Ch(mar,"D6 A6",.16,.35)],
    ["import","Import","Land in place","Importing files","ti-file-import",()=>{S(mar,"A6 D6",.06);th(.1,.2,200);}],
    ["apply","Apply","Glass tick","Applying filters or changes","ti-adjustments",()=>{tk(0,.2,4200);glass(N("A6"),.01,.1,.5);}],
    ["create","Create","Pop then chime","New item or project","ti-plus",()=>{gl(500,1000,.08,.22,0,"sine",2500);mar(N("E6"),.07,.14,.25);}],
    ["invite","Invite","Kalimba triad","Inviting teammates","ti-users-plus",()=>S(kal,"E6 G#6 B6",.08)],
    ["accept","Accept","Warm fifth","Accepting an invite","ti-circle-check",()=>S(mar,"D6 A6",.08,.2,.4)],
    ["decline","Decline","Gentle minor step","Declining an invite","ti-circle-x",()=>S(tr2,"A5 F5",.1)],
    ["pay","Pay now","Glass chord","Payment button","ti-credit-card",()=>{tk(0,.15);Ch(bell,"D6 F#6 A6 D7",.09,1.1,.02);}],
    ["checkout","Checkout","Wooden run","Going to checkout","ti-shopping-bag",()=>S(wood,"C6 E6 G6 C7",.05)],
    ["redeem","Redeem","Sparkle pair","Redeeming a code","ti-gift",()=>S(bell,"G6 D7",.06,.1,.9)],
    ["book","Book","Steady triad","Booking or reserving","ti-calendar-plus",()=>S(mar,"F5 C6 F6",.08)],
    ["vote","Vote","Firm tap","Polls and voting","ti-checkbox",()=>{tk(0,.2,3500);th(0,.22,230);mar(N("C6"),.02,.14,.2);}],
    ["rate","Rate","Five-step run","Star ratings","ti-star",()=>S(kal,"C6 D6 E6 G6 A6",.045,.12)],
    ["generate","Generate","Swell and glass","Generating with AI","ti-wand",()=>{sw(.4,300,2400,.18);S(glass,"E6 B6",.12,.08,.9,.25);}],
    ["run","Run","Quick go","Running code or a task","ti-player-play",()=>S(wood,"G5 G6",.05)],
    ["stop","Stop","Halt","Stopping a task","ti-player-stop",()=>{S(wood,"G6 G5",.05);th(.05,.2,160);}],
    ["record","Record","Arm","Start recording","ti-player-record",()=>{gl(300,600,.06,.2);sn(N("A5"),.05,.15,.3);}],
    ["connect","Connect","Link click","Linking an account","ti-link",()=>{S(mar,"C6 G6",.07);tk(.07,.12,5000);}],
    ["request","Request","Polite ask","Sending a request","ti-hand-stop",()=>S(kal,"G5 B5",.09)],
    ["donate","Donate","Warm chord","Donations and tips","ti-heart-handshake",()=>Ch(bell,"F5 A5 C6 F6",.08,1.2,.05)],
    ["learn-more","Learn more","Light pair","Secondary links","ti-book",()=>S(sn,"E6 A6",.06,.12)]],
  notification: [
    ["message","Message","Two-note marimba","New chat message","ti-message",()=>{mar(1046,0,.2);mar(1318,.11,.2,.45);}],
    ["mention","Mention","Glass ping","Someone tagged you","ti-at",()=>{glass(1568,0,.12,.6);glass(2093,.09,.1,.9);}],
    ["reminder","Reminder","Three-note nudge","Task reminders","ti-clock",()=>{mar(784);mar(988,.12);mar(784,.24,.2,.45);}],
    ["calendar","Calendar","Double bell","Upcoming events","ti-calendar",()=>{bell(1318,0,.12,.7);bell(1318,.35,.1,.9);}],
    ["incoming-call","Incoming call","Short trill","Calls and invites","ti-phone",()=>{for(let r=0;r<2;r++)for(let j=0;j<8;j++)tri(j%2?831:659,.05,r*.6+j*.05,.12,3500);}],
    ["urgent","Urgent","Triple pulse","Needs attention now","ti-alert-triangle",()=>[0,.13,.26].forEach(a=>tri(880,.1,a,.18,4000))],
    ["chat-bubble","Chat bubble","Two bubbles","Typing or replies","ti-message-circle",()=>{tone(520,.07,{to:820,v:.25,lp:3000});tone(760,.08,{to:1150,v:.2,at:.09,lp:3000});}],
    ["inbox","Inbox","Single glass","New email","ti-inbox",()=>glass(2093,0,.14,1.4)],
    ["update","Update","Rising arpeggio","Update available","ti-refresh-dot",()=>[523,659,784,1046].forEach((f,i)=>mar(f,i*.06,.15,.35))],
    ["ping","Ping","Pure tone","Subtle heads-up","ti-bell",()=>tone(1760,.5,{v:.14,rev:.4,a:.003})],
    ["direct-message","Direct message","Kalimba fourth","Private message","ti-message-2",()=>S(kal,"B5 E6",.1)],
    ["group-message","Group message","Rising triad","Group chat activity","ti-messages",()=>S(mar,"E6 G6 B6",.07,.15)],
    ["reply","Reply","Falling third","Someone replied","ti-arrow-back-up",()=>S(mar,"G6 E6",.09,.18)],
    ["reaction","Reaction","Pop and glint","Emoji reactions","ti-mood-smile",()=>{gl(600,1100,.06,.18);glass(N("B6"),.05,.08,.4);}],
    ["comment","Comment","Wood pair","New comment","ti-message-dots",()=>S(wood,"D6 F#6",.08)],
    ["thread-reply","Thread reply","Wood triad","Reply in a thread","ti-message-reply",()=>S(wood,"F#6 A6 D7",.06,.15)],
    ["friend-request","Friend request","Kalimba triad","Connection requests","ti-user-plus",()=>S(kal,"C6 E6 G6",.1)],
    ["new-follower","New follower","Glass fifth","Someone followed you","ti-user-heart",()=>S(glass,"G6 D7",.1,.09,.8)],
    ["email","Email","Open glass","New email arrived","ti-mail",()=>Ch(glass,"E6 A6",.1,1.2)],
    ["newsletter","Newsletter","Calm triad","Digest emails","ti-news",()=>S(mar,"C6 F6 A6",.09,.14)],
    ["task-assigned","Task assigned","Knock and lift","Work assigned to you","ti-clipboard-check",()=>S(mar,"D6 D6 A6",.09)],
    ["task-due","Task due","Falling bell","Deadline approaching","ti-hourglass",()=>S(bell,"E6 C6",.18,.1,.7)],
    ["meeting-start","Meeting start","Opening bells","Meeting is starting","ti-video",()=>S(bell,"G5 C6 E6",.12,.1,1)],
    ["meeting-ending","Meeting ending","Closing bells","Meeting ends soon","ti-video-off",()=>S(bell,"E6 C6 G5",.14,.09,1)],
    ["timer-done","Timer done","Three soft pairs","Timer finished","ti-alarm",()=>rep(3,.3,a=>S(mar,"A6 E6",.08,.16,.25,a))],
    ["alarm","Alarm","Bright repeat","Alarms","ti-alarm",()=>rep(3,.22,a=>S(tr2,"A6 E7",.07,.14,.12,a))],
    ["price-alert","Price alert","Quick fall","Price changes","ti-trending-down",()=>S(mar,"G6 E6 C6",.06)],
    ["delivery","Delivery","Kalimba run","Order delivered","ti-truck-delivery",()=>S(kal,"D6 F#6 A6 D7",.07,.14)],
    ["order-shipped","Order shipped","Wood triad","Order on its way","ti-package",()=>{th(0,.18,220);S(wood,"C6 E6 G6",.07,undefined,undefined,.03);}],
    ["payment-received","Payment received","Bright chord","Money came in","ti-cash",()=>Ch(bell,"C6 E6 G6 C7",.08,1.1,.04)],
    ["payment-failed","Payment failed","Low fall","Card declined","ti-credit-card-off",()=>S(tr2,"E5 C5",.14,.18,.25)],
    ["security-alert","Security alert","Double warning","Suspicious activity","ti-shield-exclamation",()=>rep(2,.18,a=>S(tr2,"F#6 C6",.07,.15,.12,a))],
    ["new-login","New sign-in","Glass fall","New device signed in","ti-device-laptop",()=>S(glass,"C7 G6",.1,.1,.7)],
    ["download-complete","Download complete","Kalimba climb","Download finished","ti-download",()=>S(kal,"G5 B5 D6 G6",.06)],
    ["upload-complete","Upload complete","Glass fifth","Upload finished","ti-cloud-check",()=>S(glass,"D6 A6",.09,.1,.9)],
    ["backup-done","Backup done","Warm chord","Backup finished","ti-database",()=>Ch(mar,"F5 C6 F6",.14,.4)],
    ["low-storage","Low storage","Muted repeat","Storage almost full","ti-alert-circle",()=>S(tr2,"D6 D6",.14,.14,.12)],
    ["live-now","Live now","Swell and bells","Someone went live","ti-broadcast",()=>{sw(.2,800,3000,.15);S(bell,"A5 E6 A6",.08,.1,.9,.1);}],
    ["story","New story","Soft rise","Stories and status","ti-circle-dashed",()=>gl(700,1200,.07,.15)],
    ["poll-closed","Poll closed","Wood turn","Poll results ready","ti-chart-bar",()=>S(wood,"A5 E6 C#6",.08)],
    ["new-episode","New episode","Kalimba leap","New content released","ti-player-play",()=>S(kal,"E6 B6 G#6",.09)],
    ["weather","Weather","Glass triad","Weather alerts","ti-cloud",()=>Ch(glass,"D6 F#6 A6",.07,1.3,.06)],
    ["breaking-news","Breaking news","Repeated bell","Important news","ti-speakerphone",()=>S(bell,"D6 D6 A6",.1,.1,.6)],
    ["quiet","Quiet ping","Barely there","Low-priority updates","ti-bell-z",()=>sn(N("C6"),0,.08,.8)],
    ["digest","Daily digest","Gentle arpeggio","Daily summaries","ti-list-details",()=>S(mar,"A5 C6 E6 A6",.09,.12)],
    ["presence","Online","Rise and tick","Someone came online","ti-circle-dot",()=>{gl(900,1300,.05,.1);tk(.04,.1,5000);}],
    ["typing","Typing","Three dots","Someone is typing","ti-dots",()=>rep(3,.1,a=>sn(N("E6"),a,.05,.05))],
    ["voice-message","Voice message","Breath and note","Voice notes","ti-microphone",()=>{gl(300,500,.12,.15);kal(N("A5"),.08,.15,.4);}],
    ["missed-call","Missed call","Soft fall","Missed calls","ti-phone-x",()=>S(tr2,"A5 F#5",.12,.14,.2)],
    ["sync-complete","Synced","Glass climb","Data synced","ti-refresh",()=>S(glass,"E6 G#6 B6",.06,.09,.8)]],
  feedback: [
    ["success","Success","Up a fifth","Task done","ti-circle-check",()=>{mar(784,0,.2);mar(1175,.09,.22,.5);}],
    ["error","Error","Low half-step","Something failed","ti-circle-x",()=>{tri(330,.12,0,.22,1500);tri(311,.2,.12,.22,1500);}],
    ["warning","Warning","Two muted taps","Check before going on","ti-alert-circle",()=>{tri(622,.09,0,.2,2500);tri(622,.14,.14,.2,2500);}],
    ["info","Info","Single marimba","Neutral tips","ti-info-circle",()=>mar(1046,0,.2,.4)],
    ["toggle-on","Toggle on","Tick up","Switch turned on","ti-toggle-right",()=>{tk(0,.2,3000);tone(900,.04,{type:"triangle",v:.12,rev:0});tone(1350,.05,{type:"triangle",v:.12,at:.04,rev:0});}],
    ["toggle-off","Toggle off","Tick down","Switch turned off","ti-toggle-left",()=>{tk(0,.2,3000);tone(1350,.04,{type:"triangle",v:.12,rev:0});tone(900,.05,{type:"triangle",v:.12,at:.04,rev:0});}],
    ["copied","Copied","Tick and sparkle","Copy to clipboard","ti-copy",()=>{tk(0,.2,5000);mar(1568,.03,.1,.15);}],
    ["deleted","Deleted","Crumple","Removing items","ti-trash",()=>{cr(.16,1800,400,.4);th(.02,.3,140);}],
    ["saved","Saved","Settle","Auto or manual save","ti-device-floppy",()=>{th(0,.2,220);mar(988,.03,.14,.3);}],
    ["undo","Undo","Glide back","Undo an action","ti-arrow-back",()=>{tone(700,.12,{to:440,v:.2,lp:2500});tk(.1,.12,3500);}],
    ["valid","Valid input","Quiet check","Field passes validation","ti-check",()=>{tk(0,.14,5000);sn(N("E6"),0,.08,.12);}],
    ["invalid","Invalid input","Tight half-step","Field fails validation","ti-x",()=>S(tr2,"C#5 C5",.06,.16,.12)],
    ["required","Required","Dull knock","Missing required field","ti-asterisk",()=>{tr2(N("D5"),0,.16,.12);th(0,.12,180);}],
    ["complete","Complete","Bright triad","Whole flow finished","ti-checks",()=>{Ch(mar,"C6 E6 G6",.14,.45,.03);bell(N("C7"),.12,.06,.8);}],
    ["failed","Failed","Falling minor","Action could not finish","ti-alert-octagon",()=>S(tr2,"G5 Eb5 C5",.09,.16,.2)],
    ["retrying","Retrying","Two wood taps","Trying again","ti-reload",()=>rep(2,.12,a=>wood(N("E6"),a,.14,.08))],
    ["loading","Loading","Slow rise","Work started","ti-loader",()=>gl(500,700,.15,.1)],
    ["loaded","Loaded","Kalimba fourth","Content ready","ti-circle-check",()=>S(kal,"E6 A6",.07)],
    ["progress-25","Progress 25%","Low step","Progress checkpoints","ti-progress",()=>kal(N("D6"),0,.16,.3)],
    ["progress-50","Progress 50%","Middle step","Progress checkpoints","ti-progress",()=>kal(N("F#6"),0,.16,.3)],
    ["progress-75","Progress 75%","High step","Progress checkpoints","ti-progress",()=>kal(N("A6"),0,.16,.3)],
    ["progress-100","Progress 100%","Full run","Progress complete","ti-progress-check",()=>S(kal,"D6 F#6 A6 D7",.05)],
    ["checkbox-on","Checkbox on","Tick with shine","Checking a box","ti-square-check",()=>{tk(0,.18,4800);sn(N("A6"),.005,.06,.06);}],
    ["checkbox-off","Checkbox off","Dry tick","Unchecking a box","ti-square",()=>{tk(0,.15,3800);sn(N("D6"),0,.05,.05);}],
    ["radio","Radio select","Wood dot","Picking one option","ti-circle-dot",()=>wood(N("D7"),0,.14,.06)],
    ["slider-step","Slider step","Fine tick","Slider detents","ti-adjustments-horizontal",()=>{tk(0,.24,5200);sn(N("G7"),0,.03,.02);}],
    ["slider-limit","Slider limit","Soft wall","Slider hits the end","ti-arrow-bar-right",()=>{th(0,.25,150);tr2(N("G4"),0,.12,.08);}],
    ["focus","Field focus","Faint lift","Focusing an input","ti-cursor-text",()=>{S(sn,"F6 A6",.02,.08,.06);}],
    ["char-limit","Character limit","Two short taps","Text too long","ti-letter-case",()=>rep(2,.08,a=>tr2(N("B5"),a,.12,.06))],
    ["pasted","Pasted","Tick and wood","Paste from clipboard","ti-clipboard",()=>{tk(0,.2,4500);wood(N("G6"),.02,.12,.08);}],
    ["cut","Cut","Snip","Cut to clipboard","ti-scissors",()=>{nz(.05,{v:.3,hz:3500,to:6000,q:2,sh:2});tk(.03,.1);}],
    ["duplicated","Duplicated","Double wood","Making a copy","ti-copy-plus",()=>S(wood,"E6 E6",.06)],
    ["restored","Restored","Lift back","Restoring from trash","ti-restore",()=>{gl(400,700,.08,.15);S(mar,"C6 G6",.06,.14,.3,.05);}],
    ["archived","Archived","Box away","Archiving items","ti-archive",()=>{cr(.12,1500,500,.25);wood(N("C6"),.05,.14);}],
    ["pinned","Pinned","Push pin","Pinning items","ti-pin",()=>{th(0,.2,260);wood(N("A6"),.01,.12,.06);}],
    ["unpinned","Unpinned","Pull out","Unpinning items","ti-pinned-off",()=>{tk(0,.18,3500);gl(500,300,.06,.12);}],
    ["locked","Locked field","Muffled knock","Read-only field","ti-lock",()=>{th(0,.25,150);tr2(N("A4"),0,.12,.1);}],
    ["denied","Permission denied","Tritone fall","No access","ti-ban",()=>S(tr2,"E5 Bb4",.1,.16,.2)],
    ["sent","Sent","Air and dot","Message sent","ti-send",()=>{sw(.18,700,3800,.22,0,2.5);kal(N("B6"),.14,.1,.3);}],
    ["received","Received","Soft fall","Message received","ti-mail-down",()=>S(sn,"B6 G6",.06,.1)],
    ["empty","Empty state","Lone glass","Nothing here yet","ti-box",()=>glass(N("D6"),0,.08,.9)],
    ["end-of-list","End of list","Soft floor","Reached the bottom","ti-arrow-bar-to-down",()=>{th(0,.18,200);wood(N("C5"),0,.12,.1);}],
    ["refreshed","Refreshed","Wood fourth","Content refreshed","ti-refresh",()=>S(mar,"D6 G6",.07,.14)],
    ["rate-limit","Rate limited","Three low taps","Too many attempts","ti-clock-pause",()=>rep(3,.1,a=>tr2(N("C5"),a,.12,.05))],
    ["confirm-delete","Confirm delete","Serious fall","Before deleting","ti-trash-x",()=>S(tr2,"D5 A4",.1,.18,.2)],
    ["milestone","Milestone","Major seventh chord","Big goal reached","ti-trophy",()=>Ch(bell,"C6 E6 G6 B6",.08,1.2,.05)],
    ["streak","Streak","Quick climb","Daily streaks","ti-flame",()=>S(mar,"E6 F#6 G#6 B6",.05,.14)],
    ["tutorial-step","Tutorial step","Kalimba note","Guided tours","ti-school",()=>{tk(0,.1,5000);kal(N("G#6"),.01,.14,.35);}],
    ["yes","Yes","Small rise","Quick positive","ti-thumb-up",()=>gl(500,800,.08,.18)],
    ["no","No","Small fall","Quick negative","ti-thumb-down",()=>gl(400,280,.1,.18,0,"triangle",1500)]],
  other: [
    ["hover","Hover","Barely there","Hover on menus","ti-hand-finger",()=>{sn(N("E7"),0,.1,.03);}],
    ["tab-switch","Tab switch","Crisp tick","Tabs and segments","ti-layout-navbar",()=>{tk(0,.18,4200);tone(1200,.03,{v:.06,rev:0});}],
    ["open","Open","Whoosh up","Opening panels","ti-arrows-maximize",()=>{sw(.12,700,2600,.22,0,1.5);mar(880,.08,.12,.2);}],
    ["close","Close","Whoosh down","Closing panels","ti-arrows-minimize",()=>{sw(.12,2600,700,.22,0,1.5);mar(660,.06,.12,.2);}],
    ["swipe","Swipe","Air sweep","Swipe gestures","ti-hand-move",()=>{air(.22,2200,.35);sw(.18,1500,4500,.1,.03,3);}],
    ["key-press","Key press","Thock and tick","Typing feedback","ti-keyboard",()=>{th(0,.35,170);tk(0,.25,5500);}],
    ["pick-up","Pick up","Lift","Start dragging","ti-drag-drop",()=>{tone(280,.07,{to:520,v:.22,lp:2000});tk(.01,.12);}],
    ["drop","Drop","Land","Drop into place","ti-arrow-bar-to-down",()=>{tone(520,.08,{to:200,v:.25,lp:2000});th(.05,.35,130);}],
    ["refresh","Refresh","Rise and ding","Pull to refresh","ti-refresh",()=>{tone(400,.25,{to:1200,v:.1,a:.08,lp:3000});mar(1318,.24,.14,.3);}],
    ["shutter","Shutter","Double clack","Screenshots","ti-camera",()=>{nz(.02,{v:.5,hz:3000,q:.8,sh:5});th(0,.3,250);nz(.03,{v:.45,hz:2200,q:.8,sh:5,at:.07});th(.07,.25,200);}],
    ["menu-open","Menu open","Flick up","Opening menus","ti-menu-2",()=>{gl(600,900,.05,.12);tk(.04,.12,5000);}],
    ["menu-close","Menu close","Flick down","Closing menus","ti-x",()=>{gl(900,600,.05,.1);tk(0,.1,3000);}],
    ["dropdown","Dropdown","Wood click","Opening a select","ti-selector",()=>{tk(0,.12);wood(N("E6"),0,.12,.06);}],
    ["select-item","Select item","Tiny shine","Choosing from a list","ti-check",()=>{tk(0,.16,5000);sn(N("C7"),0,.05,.05);}],
    ["context-menu","Context menu","Quick pair","Right-click menus","ti-dots-vertical",()=>S(wood,"C6 G6",.03,.12,.06)],
    ["tooltip","Tooltip","Whisper","Showing a tooltip","ti-message-circle-2",()=>{S(sn,"B6 E7",.03,.08,.05);}],
    ["scroll-tick","Scroll tick","Fine detent","Pickers and wheels","ti-arrows-vertical",()=>{tk(0,.22,5200);}],
    ["snap","Snap","Magnet click","Snapping to a grid","ti-magnet",()=>{th(0,.22,320);tk(0,.2,6000);wood(N("C7"),.01,.08,.04);}],
    ["zoom-in","Zoom in","Rising glide","Zooming in","ti-zoom-in",()=>{gl(500,900,.12,.12,0,"triangle",2500);tk(.11,.08,5000);}],
    ["zoom-out","Zoom out","Falling glide","Zooming out","ti-zoom-out",()=>{tk(0,.08,5000);gl(900,500,.12,.12,0,"triangle",2500);}],
    ["resize","Resize","Stretch","Resizing panels","ti-arrows-diagonal",()=>{rep(4,.035,(a,i)=>tk(a,.14,2600+i*700));}],
    ["select-all","Select all","Wood ripple","Selecting everything","ti-select-all",()=>S(wood,"C6 E6 G6",.02,.1,.06)],
    ["deselect","Deselect","Wood dot","Clearing a selection","ti-square-off",()=>wood(N("C6"),0,.1,.06)],
    ["multi-select","Multi-select","Double tick","Adding to a selection","ti-list-check",()=>{tk(0,.14);tk(.04,.12,5200);}],
    ["reorder","Reorder","Shuffle ticks","Reordering a list","ti-arrows-sort",()=>{tk(0,.12,3000);tk(.06,.12,3600);}],
    ["drag-over","Drag over","Soft hum","Hovering a drop zone","ti-drag-drop-2",()=>sn(N("G5"),0,.08,.1)],
    ["focus-ring","Focus ring","Faintest ping","Keyboard focus","ti-focus-2",()=>{tk(0,.14,7000);sn(N("A7"),0,.07,.03);}],
    ["expand-row","Expand row","Lift and tick","Expanding a row","ti-chevron-down",()=>{gl(600,800,.06,.12);tk(0,.1);}],
    ["collapse-row","Collapse row","Settle","Collapsing a row","ti-chevron-up",()=>gl(800,600,.06,.12)],
    ["accordion","Accordion","Wood fold","Accordion sections","ti-layout-list",()=>S(wood,"G6 D6",.04,.1,.06)],
    ["carousel-next","Carousel next","Slide and tick","Next slide","ti-chevron-right",()=>{wood(N("G6"),0,.12,.06);gl(700,1000,.06,.08);}],
    ["carousel-prev","Carousel back","Slide back","Previous slide","ti-chevron-left",()=>{tr2(N("D6"),0,.12,.06);gl(1000,700,.06,.08);}],
    ["breadcrumb","Breadcrumb","Light tick","Breadcrumb links","ti-slash",()=>{wood(N("F6"),0,.1,.05);}],
    ["search-open","Search open","Flick and glass","Opening search","ti-search",()=>{sw(.1,800,2500,.15);glass(N("A6"),.05,.06,.4);}],
    ["search-result","Search result","Bright pair","Results found","ti-list-search",()=>S(sn,"E6 B6",.04,.08)],
    ["no-results","No results","Dim pair","Nothing found","ti-search-off",()=>S(sn,"E6 C6",.08,.08)],
    ["color-pick","Color pick","Kalimba dot","Choosing a color","ti-color-picker",()=>kal(N("D7"),0,.1,.2)],
    ["emoji-pick","Emoji pick","Playful pop","Choosing an emoji","ti-mood-happy",()=>gl(700,1300,.05,.18)],
    ["sticker","Sticker","Pop and land","Placing a sticker","ti-sticker",()=>{gl(300,700,.06,.25);th(.04,.18,200);}],
    ["pen-stroke","Pen stroke","Fine scratch","Drawing tools","ti-pencil",()=>nz(.18,{v:.12,hz:4500,q:.7,swell:1})],
    ["eraser","Eraser","Soft rub","Erasing","ti-eraser",()=>{rep(3,.05,a=>nz(.05,{v:.14,hz:1400,q:.8,swell:1,at:a}));}],
    ["marker","Highlighter","Felt swipe","Highlighting text","ti-highlight",()=>{nz(.14,{v:.15,hz:1200,q:2.5,swell:1});nz(.05,{v:.06,hz:5000,q:1,sh:2,at:.1});}],
    ["lasso","Lasso","Looping sweep","Lasso selection","ti-lasso",()=>{S(sn,"C6 E6 G6 E6",.06,.06,.1);sw(.25,600,2000,.08);}],
    ["crop","Crop","Two clicks","Cropping images","ti-crop",()=>{tk(0,.2,3000);tk(.05,.2,2600);}],
    ["rotate","Rotate","Wood turn","Rotating items","ti-rotate",()=>S(wood,"C6 D6 E6",.03,.1,.05)],
    ["long-press","Long press","Hold and click","Press and hold","ti-hand-click",()=>{gl(200,300,.2,.2);tk(.2,.15);}],
    ["double-tap","Double tap","Two taps","Double tap gestures","ti-pointer",()=>{tk(0,.18);tk(.08,.18);}],
    ["scroll-top","Scroll to top","Rise and dot","Back to top","ti-arrow-bar-to-up",()=>{gl(600,1200,.15,.12);wood(N("C7"),.13,.1,.06);}],
    ["screen-record","Screen record","Octave pair","Start screen recording","ti-screen-share",()=>S(sn,"A5 A6",.1,.12)],
    ["volume-step","Volume step","Pure dot","Volume controls","ti-volume",()=>{tr2(N("C6"),0,.14,.05);}]],
  transition: [
    ["page-forward","Page forward","Rising sweep","Navigating forward","ti-arrow-right",()=>{sw(.18,700,2600,.2,0,2.5);tk(.16,.08,4000);}],
    ["page-back","Page back","Falling sweep","Navigating back","ti-arrow-left",()=>{sw(.18,2600,700,.2,0,1);wood(N("C6"),.15,.08,.05);}],
    ["modal-open","Modal open","Sweep and dot","Opening a dialog","ti-app-window",()=>{gl(500,800,.1,.12);sn(N("E6"),.08,.1,.25);air(.12,1800,.06);}],
    ["modal-close","Modal close","Sweep away","Closing a dialog","ti-x",()=>{S(sn,"E6 B5",.05,.08,.1);sw(.08,2200,900,.08);}],
    ["sheet-up","Sheet up","Slow rise","Bottom sheet opens","ti-layout-bottombar-expand",()=>{gl(250,500,.25,.15,0,"triangle",1200);air(.25,1000,.1);}],
    ["sheet-down","Sheet down","Slow fall","Bottom sheet closes","ti-layout-bottombar-collapse",()=>{gl(500,250,.25,.15,0,"triangle",1200);th(.22,.15,180);}],
    ["drawer-open","Drawer open","Slide and stop","Side drawer opens","ti-layout-sidebar-left-expand",()=>{sw(.2,500,1500,.18,0,1);th(.18,.12,240);tk(.18,.1,3000);}],
    ["drawer-close","Drawer close","Slide and settle","Side drawer closes","ti-layout-sidebar-left-collapse",()=>{sw(.18,1500,500,.18);th(.16,.15,200);}],
    ["popover","Popover","Small pop","Popovers","ti-message-circle-2",()=>{gl(700,1000,.05,.12);sw(.06,2000,4000,.08);}],
    ["fade-in","Fade in","Breath in","Content fades in","ti-eye",()=>{air(.3,1500,.18);sn(N("E5"),.1,.06,.3);}],
    ["fade-out","Fade out","Breath out","Content fades out","ti-eye-off",()=>{air(.3,800,.15);sn(N("A4"),.05,.06,.3);}],
    ["whoosh-short","Whoosh short","Quick air","Fast motion","ti-wind",()=>sw(.1,800,3500,.25,0,2)],
    ["whoosh-long","Whoosh long","Long air","Big motion","ti-wind",()=>sw(.45,300,3500,.25,0,2.2)],
    ["whoosh-deep","Whoosh deep","Low air","Heavy motion","ti-wind",()=>sw(.35,150,900,.35,0,1.5)],
    ["whoosh-airy","Whoosh airy","Soft breath","Light motion","ti-feather",()=>{air(.4,5000,.2);sn(N("E7"),.15,.03,.3);}],
    ["swish-up","Swish up","Bright rise","Upward motion","ti-arrow-up",()=>sw(.15,1000,5000,.2,0,3)],
    ["swish-down","Swish down","Bright fall","Downward motion","ti-arrow-down",()=>sw(.15,5000,1000,.2,0,3)],
    ["page-turn","Page turn","Paper flip","Reading apps","ti-book-2",()=>{rep(2,.06,(a,i)=>nz(.08,{v:.2,hz:[3000,1800][i],q:1.2,sh:2,at:a}));tk(.15,.1,3000);}],
    ["card-flip","Card flip","Flip and tap","Flipping cards","ti-cards",()=>{rep(3,.025,(a,i)=>nz(.02,{v:.2,hz:[1800,2600,3400][i],q:2,sh:3,at:a}));tk(.09,.14,3000);}],
    ["tab-slide","Tab slide","Glide and tick","Sliding tab indicator","ti-layout-navbar",()=>{gl(900,1300,.07,.1);tk(.06,.12,4500);}],
    ["zoom-through","Zoom through","Rush forward","Zoom transitions","ti-zoom-in",()=>{sw(.3,300,3000,.2);gl(300,900,.3,.06);}],
    ["shrink","Shrink","Pull back","Minimizing","ti-zoom-out",()=>{sw(.25,3000,300,.2);gl(900,300,.25,.05);}],
    ["dissolve","Dissolve","Breath and glint","Cross-fades","ti-blur",()=>{air(.4,2500,.15);glass(N("B6"),.2,.05,.6);}],
    ["reveal","Reveal","Sweep and shine","Revealing content","ti-eye-check",()=>{sw(.3,400,2000,.15);Ch(glass,"E6 B6",.06,1,.03,.2);}],
    ["hide","Hide","Sweep away","Hiding content","ti-eye-closed",()=>{air(.18,700,.12);sn(N("A5"),0,.05,.15);}],
    ["expand","Expand","Swell up","Expanding views","ti-arrows-maximize",()=>{gl(400,800,.18,.12);tk(.17,.1,4500);}],
    ["collapse","Collapse","Swell down","Collapsing views","ti-arrows-minimize",()=>{gl(800,400,.18,.12,0,"triangle",1500);th(.16,.12,200);}],
    ["split-view","Split view","Part and click","Opening split view","ti-layout-columns",()=>{tk(0,.14,3500);tk(.06,.14,4500);gl(600,700,.12,.08);}],
    ["fullscreen","Full screen","Rush and land","Entering full screen","ti-maximize",()=>{sw(.2,300,2500,.2);Ch(mar,"C5 G5",.12,.3,.01,.18);}],
    ["exit-fullscreen","Exit full screen","Rush back","Leaving full screen","ti-minimize",()=>{sw(.15,2500,600,.12);S(mar,"G5 C5",.12,.18,.3,.08);}],
    ["app-switch","App switch","Sweep and pair","Switching apps","ti-switch-horizontal",()=>{sw(.16,900,2800,.18);S(sn,"E6 A6",.05,.06,.12,.12);}],
    ["workspace","Workspace switch","Wide sweep","Switching workspaces","ti-layout-board",()=>{sw(.12,600,2400,.15);sw(.12,2400,600,.12,.12);wood(N("D6"),.22,.12,.08);}],
    ["onboarding-next","Onboarding next","Sweep and note","Onboarding steps","ti-player-track-next",()=>{tk(0,.1,4000);S(kal,"A5 E6",.08,.12,.3);}],
    ["onboarding-done","Onboarding done","Sweep and run","Finishing onboarding","ti-flag-check",()=>{sw(.2,600,3000,.15);S(kal,"C6 E6 G6 C7",.06,.14,.4,.15);}],
    ["scene-change","Scene change","Air and glass","Big context change","ti-photo",()=>{air(.5,1200,.2);Ch(glass,"D6 A6",.05,1.2,.05);}],
    ["load-in","Load in","Quiet climb","Content arriving","ti-loader-2",()=>{S(kal,"C6 E6 G6",.05,.1,.25);}],
    ["load-out","Load out","Quiet descent","Content leaving","ti-loader-3",()=>S(sn,"G6 E6 C6",.05,.06,.12)],
    ["step-forward","Step forward","Tick and lift","Steppers forward","ti-chevrons-right",()=>{S(wood,"E6 A6",.04,.12,.06);}],
    ["step-back","Step back","Tick and drop","Steppers back","ti-chevrons-left",()=>{S(tr2,"D6 A5",.05,.1,.06);}],
    ["toast-in","Toast in","Slide and dot","Toast appears","ti-message",()=>{sw(.1,1500,3500,.12);sn(N("B6"),.08,.06,.15);}],
    ["toast-out","Toast out","Slide away","Toast leaves","ti-message-off",()=>{S(sn,"B6 E6",.05,.06,.1);air(.12,2500,.06);}],
    ["banner-in","Banner in","Drop and tap","Banner appears","ti-layout-navbar-expand",()=>{gl(600,900,.08,.12);wood(N("G6"),.07,.1,.08);}],
    ["banner-out","Banner out","Lift away","Banner leaves","ti-layout-navbar-collapse",()=>{gl(900,600,.1,.1);sw(.1,2000,900,.06);}],
    ["reload","Reload","Spin up","Reloading a view","ti-reload",()=>{gl(400,1000,.25,.06);S(kal,"C6 G6",.12,.12,.3,.15);}],
    ["swoop","Swoop","Down and up","Playful motion","ti-route",()=>{sw(.3,2500,400,.2);sw(.2,400,2000,.12,.25);}],
    ["glide","Glide","Smooth drift","Smooth motion","ti-trending-up",()=>{gl(500,900,.35,.1,0,"triangle",1800);}],
    ["ripple","Ripple","Glass rings","Tap ripples","ti-ripple",()=>S(glass,"E6 B6 E7",.08,.06,.5)],
    ["shimmer","Shimmer","Sparkle run","Skeleton shimmer","ti-sparkles",()=>S(sn,"E7 F#7 G#7 B7 C#8",.04,.03,.15)],
    ["portal","Portal","Deep rush","Dramatic entry","ti-circles",()=>{sw(.6,200,3000,.18,0,2.5);gl(200,800,.6,.06);}],
    ["snap-back","Snap back","Rubber band","Overscroll bounce","ti-arrow-back",()=>{sw(.08,2500,800,.15);th(.06,.2,220);}]],
  system: [
    ["boot","Start up","Wide chord","App or device start","ti-power",()=>{air(.8,900,.12);Ch(bell,"C4 G4 C5 E5 G5",.09,2,.08);}],
    ["shutdown","Shut down","Falling chord","Closing the app","ti-power",()=>Ch(bell,"G5 E5 C5 G4",.08,1.5,.1)],
    ["sleep","Sleep","Slow fall","Going to sleep","ti-moon",()=>S(sn,"E5 C5",.2,.12,.5)],
    ["wake","Wake","Slow rise","Waking up","ti-sun",()=>S(sn,"C5 E5 G5",.12,.12,.4)],
    ["lock","Lock","Bolt shut","Locking the screen","ti-lock",()=>{th(0,.35,140);tk(0,.3,2200);tk(.04,.2,3200);}],
    ["unlock","Unlock","Bolt open","Unlocking","ti-lock-open",()=>{tk(0,.25,4000);gl(400,700,.07,.15);}],
    ["face-unlock","Face unlock","Glass fifth","Face recognition","ti-face-id",()=>S(glass,"C6 G6",.07,.1,.8)],
    ["fingerprint","Fingerprint","Scan and click","Fingerprint sensor","ti-fingerprint",()=>{gl(400,900,.12,.12);tk(.1,.15);}],
    ["passcode-wrong","Wrong passcode","Three shakes","Wrong PIN","ti-lock-x",()=>rep(3,.07,a=>tr2(N("D5"),a,.14,.05))],
    ["charging","Charging","Power climb","Charger connected","ti-battery-charging",()=>S(sn,"C5 G5 C6",.07,.14,.25)],
    ["unplugged","Unplugged","Power drop","Charger removed","ti-plug-x",()=>S(sn,"C6 G5",.08,.12)],
    ["battery-low","Battery low","Tired fall","Low battery","ti-battery-1",()=>S(tr2,"E6 C6",.15,.14,.18)],
    ["battery-full","Battery full","Glass chord","Fully charged","ti-battery-4",()=>Ch(glass,"C6 E6 G6",.08,1)],
    ["wifi-on","Wi-Fi on","Kalimba up","Wi-Fi connected","ti-wifi",()=>{rep(3,.05,(a,i)=>sn(N(["D6","F#6","A6"][i]),a,.1,.12));}],
    ["wifi-off","Wi-Fi off","Kalimba down","Wi-Fi lost","ti-wifi-off",()=>{rep(3,.05,(a,i)=>sn(N(["A6","F#6","D6"][i]),a,.1,.12));}],
    ["bluetooth-on","Bluetooth on","Quick rise","Bluetooth enabled","ti-bluetooth",()=>{S(kal,"B5 F#6",.06,.14,.3);}],
    ["bluetooth-off","Bluetooth off","Quick fall","Bluetooth disabled","ti-bluetooth-off",()=>{S(kal,"F#6 B5",.06,.12,.3);}],
    ["device-connected","Device connected","Marimba fourth","Accessory paired","ti-device-mobile",()=>S(mar,"C6 F6",.07)],
    ["device-disconnected","Device removed","Marimba fall","Accessory unpaired","ti-device-mobile-off",()=>S(mar,"F6 C6",.07,.16)],
    ["usb-in","Drive inserted","Plug and rise","External drive in","ti-usb",()=>{th(0,.25,220);S(wood,"G5 D6",.05,.14,.1,.04);}],
    ["usb-out","Drive ejected","Fall and pull","External drive out","ti-usb",()=>{S(wood,"D6 G5",.05,.14);th(.06,.2,180);}],
    ["headphones","Headphones in","Soft kalimba","Audio device changed","ti-headphones",()=>kal(N("A5"),0,.15)],
    ["airplane-on","Airplane on","Rising air","Airplane mode on","ti-plane",()=>{sw(.4,400,1800,.15);sn(N("E6"),.3,.08,.3);}],
    ["airplane-off","Airplane off","Falling air","Airplane mode off","ti-plane-off",()=>sw(.4,1800,400,.15)],
    ["dnd-on","Focus on","Quiet fall","Do not disturb on","ti-moon-stars",()=>S(sn,"A5 E5",.12,.08,.4)],
    ["dnd-off","Focus off","Quiet rise","Do not disturb off","ti-bell-ringing",()=>S(sn,"E5 A5",.12,.08,.4)],
    ["dark-mode","Dark mode","Dusk fall","Switching to dark","ti-moon",()=>S(sn,"E5 B4",.08,.1,.3)],
    ["light-mode","Light mode","Dawn rise","Switching to light","ti-sun",()=>S(sn,"B5 E6",.08,.1,.3)],
    ["screenshot","Screenshot","Flash and glint","System screenshot","ti-screenshot",()=>{nz(.03,{v:.4,hz:2500,q:.8,sh:5});glass(N("E7"),.03,.05,.4);}],
    ["volume-up","Volume up","Higher dot","Volume up key","ti-volume",()=>sn(N("A6"),0,.12,.07)],
    ["volume-down","Volume down","Lower dot","Volume down key","ti-volume-2",()=>sn(N("E6"),0,.12,.07)],
    ["install-start","Install started","Two steps","Installing an app","ti-package",()=>S(mar,"C6 E6",.08,.12)],
    ["install-done","Install done","Full climb","App installed","ti-package",()=>S(mar,"C6 E6 G6 C7",.07,.15,.35)],
    ["uninstall","Uninstalled","Full descent","App removed","ti-package-off",()=>S(mar,"C7 G6 E6 C6",.05,.12,.25)],
    ["update-ready","Update ready","Glass fifth","Update downloaded","ti-download",()=>Ch(glass,"D6 A6",.09,1.1)],
    ["restart","Restart needed","Patient bells","Restart to finish","ti-rotate-clockwise",()=>S(bell,"A5 E6",.15,.09,.8)],
    ["critical","Critical error","Heavy tritone","System failure","ti-alert-octagon",()=>S(tr2,"F5 B4",.14,.2,.3)],
    ["disk-full","Disk full","Thud and hum","Out of space","ti-database-x",()=>{th(0,.3,140);tr2(N("C5"),.04,.14,.25);}],
    ["sync-start","Sync started","Slow glide","Sync begins","ti-refresh",()=>{rep(2,.12,a=>gl(500,750,.08,.08,a));}],
    ["sync-done","Sync done","Glass fifth","Sync finished","ti-refresh-dot",()=>S(glass,"A6 E7",.07,.07,.6)],
    ["cloud-on","Cloud connected","Open fifth","Back online","ti-cloud",()=>Ch(glass,"F6 C7",.08,1)],
    ["cloud-off","Cloud lost","Sinking tone","Went offline","ti-cloud-off",()=>gl(900,450,.3,.1)],
    ["vpn-on","VPN on","Wood climb","Secure connection","ti-shield-lock",()=>S(wood,"C6 G6 C7",.05,.14)],
    ["vpn-off","VPN off","Wood descent","VPN disconnected","ti-shield-off",()=>S(wood,"C7 G6 C6",.05,.12)],
    ["mic-on","Mic on","Quick lift","Unmuting the mic","ti-microphone",()=>S(sn,"G5 D6",.04,.15,.1)],
    ["mic-off","Mic off","Quick drop","Muting the mic","ti-microphone-off",()=>S(sn,"D6 G5",.04,.15,.1)],
    ["camera-on","Camera on","Click and rise","Turning on the camera","ti-video",()=>{tk(0,.18,3500);S(sn,"A5 E6",.05,.1,.12);}],
    ["camera-off","Camera off","Fall and click","Turning off the camera","ti-video-off",()=>{S(sn,"E6 A5",.05,.1,.12);tk(.08,.12);}],
    ["permission-granted","Access granted","Kalimba fifth","Permission allowed","ti-shield-check",()=>S(kal,"C6 G6",.08)],
    ["trash-empty","Empty trash","Long crumple","Emptying the trash","ti-trash",()=>{cr(.4,2500,300,.35);th(.2,.25,120);}]]
};
// ---- mechanical keyboards ----
// A keystroke is a short impact that rings the keycap, plate and case at their own resonances (strikeBank),
// plus what real switches do: linear scratch, tactile bump, click jacket or click bar, spring ping,
// stabilizer rattle, a hollow body on long keys, and a quieter, brighter top-out when the key comes back up.
const KB = {
  "mq80": { t: "linear", b: "IQUNIX", n: "MQ80", d: "Low-profile Kailh Gold Red in an aluminum gasket case", modes: [[2600,5,0.9],[4008,6,0.4],[1354,4,0.6]], kase: [541,5,.7], damp: 6500, short: 1, scratch: .01, level: .8, top: .35 },
  "surfer": { t: "linear", b: "Lofree Flow 2", n: "Surfer", d: "Crisp full-POM low-profile linear", modes: [[3600,8,0.9],[5710,10,0.5],[1862,5,0.4]], kase: [579,6,.5], damp: 11000, short: 1, level: .8, top: .4 },
  "void": { t: "linear", b: "Lofree Flow 2", n: "Void", d: "Silent low-profile linear", modes: [[1200,3,.5],[2000,3,.3]], kase: [400,3,.35], damp: 2600, short: 1, level: .35, top: .1, stab: .2 },
  "pulse": { t: "tactile", b: "Lofree Flow 2", n: "Pulse", d: "Low-profile tactile with a firm bump", modes: [[3200,6,0.9],[4951,8,0.45],[1570,4,0.5]], kase: [659,5,.55], damp: 8500, short: 1, bump: .45, bumpHz: 2600, top: .45 },
  "piano-pro": { t: "linear", b: "Akko", n: "Piano Pro", d: "Clacky, resonant, bright linear", modes: [[3300,9,1],[5133,11,0.6],[1956,6,0.5],[7333,13,0.25]], kase: [442,7,.55], damp: 10500, spring: .02, top: .55 },
  "jelly-black": { t: "linear", b: "Akko", n: "CS Jelly Black", d: "Clear polycarbonate linear, bright and airy", modes: [[4000,9,0.9],[6194,12,0.55],[2323,6,0.4]], kase: [477,6,.45], damp: 11500, scratch: .02, top: .5 },
  "cream-yellow-pro": { t: "linear", b: "Akko", n: "V3 Cream Yellow Pro", d: "Poppy, lubed linear", modes: [[2950,8,1],[4512,10,0.5],[1562,5,0.5]], kase: [387,7,.6], damp: 8500, top: .7 },
  "clicky-pink": { t: "tactile", b: "Akko", n: "Clicky Pink", d: "Light click jacket, bright and snappy", modes: [[3600,9,0.75],[5657,11,0.4]], kase: [488,6,.45], damp: 11500, click: { hz: 7200, q: 3.5, lvl: .75, up: .5 }, level: .85, top: .4 },
  "gateron-red": { t: "linear", b: "Keychron K2 Max", n: "Gateron Red", d: "Light linear in a plastic case", modes: [[1950,6,0.9],[3120,8,0.55],[975,4,0.5]], kase: [296,9,.75], damp: 8000, scratch: .04, spring: .04, top: .45 },
  "gateron-brown": { t: "tactile", b: "Keychron K2 Max", n: "Gateron Brown", d: "Mild tactile in a plastic case", modes: [[1750,6,0.9],[2800,8,0.5],[900,4,0.55]], kase: [270,10,.8], damp: 7000, bump: .3, spring: .04, top: .45 },
  "gateron-blue": { t: "tactile", b: "Keychron K2 Max", n: "Gateron Blue", d: "Click jacket in a plastic case", modes: [[2900,7,0.85],[4539,9,0.5],[1450,4,0.45]], kase: [371,9,.65], damp: 9500, click: { hz: 6000, q: 3, lvl: .9, up: .6 }, spring: .05, top: .45 },
  "tealios": { t: "linear", b: "ZealPC", n: "Turquoise Tealios", d: "Premium smooth linear, clean and poppy", modes: [[1600,7,1],[2651,9,0.6],[805,5,0.55]], kase: [277,7,.65], damp: 7800, top: .5 },
  "oil-king": { t: "linear", b: "Gateron", n: "Oil King", d: "Factory-lubed heavy linear, deep and smooth", modes: [[1050,6,1],[1800,7,0.55],[560,5,0.75]], kase: [210,8,.95], damp: 4800, top: .35 },
  "nk-cream": { t: "linear", b: "NovelKeys", n: "Cream", d: "Self-lubricating POM linear, creamy with a little scratch", modes: [[2250,6,1],[3558,8,0.5],[1151,5,0.5]], kase: [348,6,.6], damp: 7000, scratch: .07, top: .5 },
  "holy-panda": { t: "tactile", b: "Drop", n: "Holy Panda", d: "Big rounded bump and a loud, bright clack", modes: [[2250,7,1],[3643,9,0.6],[1125,5,0.55]], kase: [342,7,.7], damp: 9000, bump: .8, level: 1.1, top: .55 },
  "boba-u4t": { t: "tactile", b: "Gazzew", n: "Boba U4T", d: "Sharp, strong tactile with a deep thock", modes: [[1150,6,1],[1900,7,0.55],[600,5,0.75]], kase: [220,8,.95], damp: 5500, bump: 1, bumpHz: 1800, level: 1.1, top: .65 },
  "box-navy": { t: "tactile", b: "Kailh", n: "Box Navy", d: "Thick click bar, very loud click on press and release", modes: [[2550,7,1],[4057,9,0.6],[1275,5,0.5]], kase: [388,6,.6], damp: 10000, click: { hz: 4600, q: 2, lvl: 1.25, up: 1.1 }, level: 1.1, top: .45 },
  "buckling-spring": { t: "tactile", b: "IBM", n: "Buckling Spring", d: "Metal-sharp snap with the classic spring ping", modes: [[2000,6,0.9],[3200,8,0.6],[900,5,0.5]], kase: [260,5,.9], damp: 9000, click: { hz: 4200, q: 2, lvl: 1, up: .4 }, ping: { hz: 3400, lvl: .05 }, top: .5 },
  "topre-classic": { t: "tactile", b: "Topre", n: "Classic", d: "Rubber dome over a spring, muted thock", modes: [[1000,4,1],[1700,5,0.5]], kase: [300,5,.7], damp: 3500, dome: .4, top: .25, stab: .35 },
  "skcm-blue": { t: "tactile", b: "Alps", n: "SKCM Blue", d: "Crisp click leaf with a deep body", modes: [[1500,6,0.9],[2417,8,0.55],[750,5,0.55]], kase: [274,6,.75], damp: 8500, click: { hz: 3800, q: 2, lvl: .9, up: .3 }, scratch: .01, top: .4 }
};
const KB2 = {
  typewriter: { b: "Other keyboards", n: "Typewriter", d: "Type bar strike, bell and carriage on return", modes: [[1500,8,1],[2700,10,.7],[700,6,.8],[4300,12,.4]], kase: [180,6,1], damp: 9000, clank: .5, tw: 1, top: .3 },
  electric: { b: "Other keyboards", n: "Electric typewriter", d: "Motorized strike with a soft hum", modes: [[1700,7,1],[2900,9,.6],[850,5,.6]], kase: [210,6,.8], damp: 8000, clank: .3, tw: 1, hum: 1, top: .3, stab: 0.6 },
  laptop: { b: "Other keyboards", n: "Laptop", d: "Short, light scissor keys", modes: [[3200,6,.6],[5200,8,.3]], kase: [600,3,.2], damp: 9000, level: .5, short: 1, top: .15, stab: 0.2 },
  membrane: { b: "Other keyboards", n: "Membrane", d: "Soft, mushy rubber keys", modes: [[560,2.5,.6],[980,3,.4]], kase: [200,3,.6], damp: 1500, dome: .5, level: .6, top: .1, stab: 0.3 },
  lowprofile: { b: "Other keyboards", n: "Low profile", d: "Thin, crisp low-travel switches", modes: [[4400,6,.8],[6950,8,.35],[2080,5,.35]], kase: [640,4,.35], damp: 12000, short: 1, click: { hz: 5000, q: 2.5, lvl: .25, up: .15 }, top: .3 },
  terminal: { b: "Other keyboards", n: "Retro terminal", d: "Heavy clack, beep on return", modes: [[800,6,1],[1300,8,.6],[400,5,.6]], kase: [170,6,.9], damp: 6500, click: { hz: 2400, q: 2, lvl: .5, up: .2 }, beep: 1, top: .45 },
  phone: { b: "Other keyboards", n: "Phone keyboard", d: "Soft touch pops", fn: (k, r) => { const f = 900 * r(.05); if (k === "key") { gl(f, f * 1.3, .03, .1); tk(0, .05, 6000); } else if (k === "space") drum(N("A4"), 0, .12, .06); else if (k === "enter") { gl(700, 1000, .03, .1); gl(1000, 1400, .03, .08, .05); } else if (k === "back") gl(800, 500, .04, .1); else { sn(N("D7"), 0, .05, .03); sn(N("A7"), .025, .03, .03); } } },
  tablet: { b: "Other keyboards", n: "Tablet glass", d: "Fingertip taps on glass", fn: (k, r) => { if (k === "key") { tk(0, .12, 7000 * r(.05)); glass(N("A7") * r(.03), .002, .03, .12); } else if (k === "space") { th(0, .2, 140 * r(.05)); nz(.03, { v: .12, hz: 900, type: "lowpass", q: .8, sh: 3, rev: 0 }); } else if (k === "enter") { tk(0, .1, 6000); S(sn, "E6 B6", .05, .06, .05); } else if (k === "back") { tk(0, .1, 5000); gl(1400, 900, .05, .08); } else { nz(.01, { v: .1, hz: 9000, q: 1.5, sh: 6, rev: 0 }); sn(N("F#7"), 0, .025, .03); } } },
  calculator: { b: "Other keyboards", n: "Calculator", d: "Rubber key and beep", fn: (k, r) => { th(0, .15, 300 * r(.05)); sq(N({ key: "A6", space: "E6", enter: "C7", back: "F6", shift: "D7" }[k]), .005, .035, .05); } },
  piano: { b: "Other keyboards", n: "Piano keys", d: "Every key is a note", fn: k => { const sc = ["C5","D5","E5","G5","A5","C6","D6","E6"]; if (k === "key") ep(N(sc[Math.floor(Math.random() * sc.length)]), 0, .1, .5); else if (k === "space") ["C4","G4","E5"].forEach((n, i) => ep(N(n), i * .015, .07, .8)); else if (k === "enter") ["C4","E4","G4","C5"].forEach((n, i) => ep(N(n), i * .03, .07, .9)); else if (k === "back") ep(N("C4"), 0, .1, .4); else ep(N("C6"), 0, .08, .3); } }
};
// key sizes: pitch of the keycap body, loudness, ring length, stabilizer rattle, hollow cavity, two-sided impact
// key sizes and how people press them: body pitch, loudness, ring, stabilizer rattle, hollow cavity, strike force, hold before release
const KK = {
  key: { f: 1, l: 1, q: 1, stab: 0, hollow: 0, hf: 1, hard: 1, rel: .09 },
  shift: { f: .88, l: .85, q: 1.1, stab: .1, hollow: .3, hf: .92, hard: .75, rel: .24 },
  back: { f: .95, l: 1, q: 1.05, stab: .1, hollow: .2, hf: 1.08, hard: 1.3, rel: .055 },
  enter: { f: .76, l: 1.25, q: 1.3, stab: .24, hollow: .6, hf: .68, hard: 1.05, rel: .15 },
  space: { f: .6, l: 1.25, q: 1.35, stab: .32, hollow: .8, hf: .58, hard: 1, rel: .12, double: 1 }
};
function stabRattle(at, amt, r, damp = 9000, base = 2300) {
  const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) strikeBank(at + .002 + Math.random() * .012, [[base * 1.3 * r(.08), 14, 1], [base * 2 * r(.08), 18, .6], [base * .9 * r(.08), 10, .4]], { level: amt * (1 - i / (n + 1)), damp, hard: 1.6, rev: .02 });
}
// mode: "auto" plays press and release, "down" only the press, "up" only the release
function kb(id, kind, pan = 0, mode = "auto") {
  const P = KB[id] || KB2[id], K = KK[kind], r = a => 1 + (Math.random() * 2 - 1) * a;
  if (!P || !K) return;
  setForce(pan * settings.width);
  try {
    if (P.fn) { if (mode !== "up") P.fn(kind, r); return; }
    const lvl = (P.level || 1) * K.l, damp = P.damp, vel = r(.15), modes = P.modes.concat([P.kase]);
    if (K.hollow) modes.push([P.kase[0] * K.hf, P.kase[1] * 2.2, K.hollow], [P.modes[0][0] * K.f * .5, P.modes[0][1] * 1.6, K.hollow * .5]);
    if (mode !== "up") {
      const travel = P.click ? .009 : P.bump ? .012 : P.short ? .002 : .004;
      if (P.scratch) nz(.012, { v: P.scratch * vel, hz: 3200 * r(.1), q: 1.2, swell: 1, rev: 0 });
      if (P.bump) strikeBank(0, [[P.bumpHz || 1500, 3, 1], [(P.bumpHz || 1500) * .53, 3, .6]], { level: P.bump * lvl * .5 * vel, damp: 4000, hard: .6, rev: .02 });
      if (P.click) strikeBank(0, [[P.click.hz, P.click.q * 3, 1], [P.click.hz * 1.6, P.click.q * 4, .5]], { level: P.click.lvl * vel, damp: 14000, hard: 2, rev: .03 });
      if (P.dome) nz(.025, { v: P.dome * .15 * vel, hz: 700, type: "lowpass", q: .8, sh: 3, rev: 0 });
      strikeBank(travel, modes, { level: lvl * vel, fmul: K.f, qmul: K.q, damp, hard: (.9 + vel * .3) * K.hard });
      if (K.double) strikeBank(travel + .003 + Math.random() * .004, modes, { level: lvl * .55 * vel, fmul: K.f * 1.03, qmul: K.q, damp: damp * .8 });
      if (K.stab) stabRattle(travel, K.stab * lvl * (P.stab ?? 1), r, Math.min(9000, damp * 1.1), P.modes[0][0]);
      if (P.spring) tone(3800 * r(.04), .12, { type: "triangle", v: P.spring * vel, at: travel + .003, rev: .05 });
      if (P.ping) { tone(P.ping.hz * r(.02), .35, { type: "triangle", v: P.ping.lvl * vel, at: travel + .004, rev: .12 }); tone(P.ping.hz * 1.51 * r(.02), .2, { v: P.ping.lvl * .4 * vel, at: travel + .004, rev: .1 }); }
      if (P.clank) strikeBank(travel + .025 + Math.random() * .01, [[900, 6, 1], [1900, 8, .6]], { level: P.clank * lvl, damp: 6000, rev: .05 });
      if (P.tw && kind === "space") strikeBank(travel + .04, [[2500, 10, 1], [4200, 12, .5]], { level: .35, damp: 9000, hard: 1.5 });
      if (P.tw && kind === "enter") { steel(N("E7"), .05, .1, 1.2); for (let i = 0; i < 9; i++) strikeBank(.15 + i * .028, [[2800, 12, 1]], { level: .18 * (1 - i / 12), damp: 8000, hard: 1.8, rev: .03 }); }
      if (P.hum) orb(N("A2"), .12, { v: .03, rate: 30, depth: .3 });
      if (P.beep && kind === "enter") sq(N("A6"), .03, .04, .12);
    }
    if (mode !== "down") {
      const at = mode === "up" ? 0 : K.rel * r(.2), up = r(.2);
      strikeBank(at, P.modes.map(([f, q, g]) => [f * 1.22, q * .8, g]), { level: (P.level || 1) * P.top * .6 * up, fmul: K.f, damp: damp * 1.1, hard: 1.3 });
      if (P.click && P.click.up) strikeBank(at - .004, [[P.click.hz * 1.1, P.click.q * 3, 1]], { level: P.click.lvl * P.click.up * up, damp: 14000, hard: 2, rev: .03 });
      if (K.stab) stabRattle(at, K.stab * .4 * (P.stab ?? 1), r, Math.min(9000, damp * 1.1), P.modes[0][0]);
    }
  } finally { setForce(null); }
}
const KIND = [["key","Key","Letter keys","ti-keyboard"],["space","Space","Space bar","ti-space"],["enter","Enter","Enter or return","ti-corner-down-left"],["back","Backspace","Deleting text","ti-backspace"],["shift","Shift","Modifier keys","ti-arrow-big-up"]];
const swLib = t => Object.keys(KB).filter(s => KB[s].t === t).flatMap(s => KIND.map(([k, kn, use, ic]) => [s + "-" + k, KB[s].n + " · " + kn, KB[s].d, use, ic, () => kb(s, k)]));
rows.keyboard = swLib("linear"); rows.switch2 = swLib("tactile");
rows.keys2 = Object.keys(KB2).flatMap(s => KIND.map(([k, kn, use, ic]) => [s + "-" + k, KB2[s].n + " · " + kn, KB2[s].d, use, ic, () => kb(s, k)]));
const switches = Object.keys(KB).map(k => ({ id: k, brand: KB[k].b, name: KB[k].n, desc: KB[k].d })).concat(Object.keys(KB2).map(k => ({ id: k, brand: KB2[k].b, name: KB2[k].n, desc: KB2[k].d })));
const GAINS = {"cta.primary":26.822,"cta.secondary":40,"cta.submit":2.392,"cta.confirm":3.434,"cta.add-to-cart":2.368,"cta.send":5.626,"cta.like":7.112,"cta.download":2.242,"cta.purchase":1.685,"cta.cancel":4.786,"cta.publish":2.405,"cta.save-draft":5.225,"cta.sign-up":1.089,"cta.log-in":1.57,"cta.log-out":1.8,"cta.continue":3.556,"cta.back":4.311,"cta.next":15.908,"cta.finish":1.091,"cta.start-trial":1.764,"cta.upgrade":1.348,"cta.subscribe":0.924,"cta.unsubscribe":2.761,"cta.follow":4.997,"cta.unfollow":31.319,"cta.share":2.097,"cta.bookmark":12.102,"cta.unbookmark":22.346,"cta.upload":1.489,"cta.export":3.175,"cta.import":1.717,"cta.apply":3.072,"cta.create":3.911,"cta.invite":0.76,"cta.accept":1.115,"cta.decline":6.921,"cta.pay":1.253,"cta.checkout":1.844,"cta.redeem":1.379,"cta.book":1.293,"cta.vote":8.495,"cta.rate":1.181,"cta.generate":1.337,"cta.run":4.57,"cta.stop":5.778,"cta.record":3.774,"cta.connect":1.825,"cta.request":1.565,"cta.donate":1.832,"cta.learn-more":2.343,"notification.message":1.446,"notification.mention":0.902,"notification.reminder":2.204,"notification.calendar":2.161,"notification.incoming-call":16.43,"notification.urgent":13.633,"notification.chat-bubble":10.604,"notification.inbox":0.941,"notification.update":1.923,"notification.ping":2.559,"notification.direct-message":1.436,"notification.group-message":1.298,"notification.reply":2.47,"notification.reaction":2.504,"notification.comment":4.707,"notification.thread-reply":2.499,"notification.friend-request":1.274,"notification.new-follower":1.016,"notification.email":1.499,"notification.newsletter":1.954,"notification.task-assigned":1.265,"notification.task-due":2.736,"notification.meeting-start":1.966,"notification.meeting-ending":2.487,"notification.timer-done":1.447,"notification.alarm":1.831,"notification.price-alert":1.243,"notification.delivery":0.853,"notification.order-shipped":2.38,"notification.payment-received":1.34,"notification.payment-failed":5.892,"notification.security-alert":3.49,"notification.new-login":1.563,"notification.download-complete":0.965,"notification.upload-complete":1.042,"notification.backup-done":3.045,"notification.low-storage":9.513,"notification.live-now":1.539,"notification.story":40,"notification.poll-closed":2.895,"notification.new-episode":0.792,"notification.weather":1.232,"notification.breaking-news":2.171,"notification.quiet":1.04,"notification.digest":2.297,"notification.presence":40,"notification.typing":4.91,"notification.voice-message":3.208,"notification.missed-call":8.587,"notification.sync-complete":1.021,"feedback.success":1.337,"feedback.error":6.612,"feedback.warning":9.055,"feedback.info":4.646,"feedback.toggle-on":25.866,"feedback.toggle-off":29.617,"feedback.copied":10.709,"feedback.deleted":5.021,"feedback.saved":4.7,"feedback.undo":17.815,"feedback.valid":30.406,"feedback.invalid":11.57,"feedback.required":40,"feedback.complete":1.454,"feedback.failed":5.016,"feedback.retrying":14.178,"feedback.loading":31.7,"feedback.loaded":0.903,"feedback.progress-25":7.966,"feedback.progress-50":6.442,"feedback.progress-75":4.938,"feedback.progress-100":0.566,"feedback.checkbox-on":40,"feedback.checkbox-off":40,"feedback.radio":40,"feedback.slider-step":19.425,"feedback.slider-limit":40,"feedback.focus":4.537,"feedback.char-limit":19.757,"feedback.pasted":23.304,"feedback.cut":12.026,"feedback.duplicated":4.499,"feedback.restored":1.799,"feedback.archived":7.485,"feedback.pinned":35.753,"feedback.unpinned":40,"feedback.locked":40,"feedback.denied":8.44,"feedback.sent":2.78,"feedback.received":3.3,"feedback.empty":4.635,"feedback.end-of-list":40,"feedback.refreshed":2.704,"feedback.rate-limit":40,"feedback.confirm-delete":8.462,"feedback.milestone":1.422,"feedback.streak":1.27,"feedback.tutorial-step":3.765,"feedback.yes":40,"feedback.no":40,"other.hover":12.31,"other.tab-switch":40,"other.open":6.548,"other.close":7.422,"other.swipe":4.253,"other.key-press":40,"other.pick-up":40,"other.drop":7.817,"other.refresh":3.048,"other.shutter":6.833,"other.menu-open":40,"other.menu-close":40,"other.dropdown":40,"other.select-item":40,"other.context-menu":22.439,"other.tooltip":2.741,"other.scroll-tick":23.087,"other.snap":40,"other.zoom-in":37.197,"other.zoom-out":40,"other.resize":17.094,"other.select-all":16.088,"other.deselect":40,"other.multi-select":40,"other.reorder":40,"other.drag-over":40,"other.focus-ring":11.425,"other.expand-row":40,"other.collapse-row":40,"other.accordion":26.784,"other.carousel-next":40,"other.carousel-prev":40,"other.breadcrumb":40,"other.search-open":3.487,"other.search-result":3.886,"other.no-results":5.4,"other.color-pick":12.456,"other.emoji-pick":40,"other.sticker":14.267,"other.pen-stroke":6.339,"other.eraser":23.269,"other.marker":11.43,"other.lasso":6.827,"other.crop":40,"other.rotate":17.104,"other.long-press":11.93,"other.double-tap":29.709,"other.scroll-top":15.051,"other.screen-record":2.204,"other.volume-step":40,"system.boot":1.763,"system.shutdown":2.502,"system.sleep":2.958,"system.wake":3.384,"system.lock":23.788,"system.unlock":40,"system.face-unlock":1.531,"system.fingerprint":21.351,"system.passcode-wrong":17.68,"system.charging":2.425,"system.unplugged":4.776,"system.battery-low":6.473,"system.battery-full":1.946,"system.wifi-on":3.297,"system.wifi-off":4.361,"system.bluetooth-on":2.689,"system.bluetooth-off":3.656,"system.device-connected":1.914,"system.device-disconnected":2.999,"system.usb-in":7.176,"system.usb-out":7.047,"system.headphones":6.287,"system.airplane-on":3.779,"system.airplane-off":12.593,"system.dnd-on":5.08,"system.dnd-off":4.956,"system.dark-mode":6.354,"system.light-mode":3.402,"system.screenshot":4.167,"system.volume-up":32.666,"system.volume-down":40,"system.install-start":3.592,"system.install-done":1.133,"system.uninstall":2.198,"system.update-ready":1.805,"system.restart":2.591,"system.critical":5.494,"system.disk-full":7.042,"system.sync-start":29.214,"system.sync-done":1.565,"system.cloud-on":2.025,"system.cloud-off":10.904,"system.vpn-on":3.247,"system.vpn-off":5.374,"system.mic-on":8.957,"system.mic-off":9.399,"system.camera-on":8.233,"system.camera-off":8.847,"system.permission-granted":1.332,"system.trash-empty":2.189,"transition.page-forward":10.003,"transition.page-back":5.511,"transition.modal-open":2.392,"transition.modal-close":7.451,"transition.sheet-up":8.273,"transition.sheet-down":9.297,"transition.drawer-open":8.902,"transition.drawer-close":6.952,"transition.popover":33.855,"transition.fade-in":3.401,"transition.fade-out":4.068,"transition.whoosh-short":17.801,"transition.whoosh-long":5.271,"transition.whoosh-deep":7.187,"transition.whoosh-airy":1.036,"transition.swish-up":10.827,"transition.swish-down":8.387,"transition.page-turn":4.103,"transition.card-flip":8.098,"transition.tab-slide":17.928,"transition.zoom-through":7.741,"transition.shrink":7.188,"transition.dissolve":1.616,"transition.reveal":1.023,"transition.hide":11.197,"transition.expand":15.345,"transition.collapse":12.955,"transition.split-view":14.249,"transition.fullscreen":2.735,"transition.exit-fullscreen":2.142,"transition.app-switch":3.201,"transition.workspace":6.814,"transition.onboarding-next":2.238,"transition.onboarding-done":0.714,"transition.scene-change":1.301,"transition.load-in":1.741,"transition.load-out":4.55,"transition.step-forward":9.707,"transition.step-back":16.508,"transition.toast-in":3.545,"transition.toast-out":10.275,"transition.banner-in":8.57,"transition.banner-out":22.903,"transition.reload":1.949,"transition.swoop":6.735,"transition.glide":9.689,"transition.ripple":1.205,"transition.shimmer":1.824,"transition.portal":6.753,"transition.snap-back":6.872,"keys2.typewriter-key":20.129,"keys2.typewriter-space":7.289,"keys2.typewriter-enter":0.479,"keys2.typewriter-back":11.63,"keys2.typewriter-shift":25.008,"keys2.electric-key":9.105,"keys2.electric-space":5.981,"keys2.electric-enter":0.477,"keys2.electric-back":11.817,"keys2.electric-shift":12.03,"keys2.laptop-key":40,"keys2.laptop-space":40,"keys2.laptop-enter":40,"keys2.laptop-back":40,"keys2.laptop-shift":40,"keys2.membrane-key":40,"keys2.membrane-space":40,"keys2.membrane-enter":40,"keys2.membrane-back":40,"keys2.membrane-shift":40,"keys2.lowprofile-key":11.311,"keys2.lowprofile-space":3.98,"keys2.lowprofile-enter":6.912,"keys2.lowprofile-back":10.457,"keys2.lowprofile-shift":16.922,"keys2.terminal-key":26.271,"keys2.terminal-space":19.754,"keys2.terminal-enter":7.185,"keys2.terminal-back":33.07,"keys2.terminal-shift":40,"keys2.phone-key":40,"keys2.phone-space":40,"keys2.phone-enter":24.903,"keys2.phone-back":40,"keys2.phone-shift":18.97,"keys2.tablet-key":22.921,"keys2.tablet-space":40,"keys2.tablet-enter":11.09,"keys2.tablet-back":40,"keys2.tablet-shift":40,"keys2.calculator-key":40,"keys2.calculator-space":40,"keys2.calculator-enter":40,"keys2.calculator-back":40,"keys2.calculator-shift":40,"keys2.piano-key":6.584,"keys2.piano-space":2.967,"keys2.piano-enter":2.011,"keys2.piano-back":9.269,"keys2.piano-shift":10.828,"keyboard.mq80-key":40,"keyboard.mq80-space":15.768,"keyboard.mq80-enter":20.745,"keyboard.mq80-back":20.257,"keyboard.mq80-shift":32.921,"keyboard.surfer-key":17.528,"keyboard.surfer-space":8.042,"keyboard.surfer-enter":13.911,"keyboard.surfer-back":13.903,"keyboard.surfer-shift":20.341,"keyboard.void-key":40,"keyboard.void-space":40,"keyboard.void-enter":40,"keyboard.void-back":40,"keyboard.void-shift":40,"keyboard.piano-pro-key":6.484,"keyboard.piano-pro-space":7.539,"keyboard.piano-pro-enter":9.573,"keyboard.piano-pro-back":6.1,"keyboard.piano-pro-shift":12.344,"keyboard.jelly-black-key":24.707,"keyboard.jelly-black-space":9.185,"keyboard.jelly-black-enter":12.02,"keyboard.jelly-black-back":10.572,"keyboard.jelly-black-shift":18.592,"keyboard.cream-yellow-pro-key":7.64,"keyboard.cream-yellow-pro-space":7.455,"keyboard.cream-yellow-pro-enter":8.743,"keyboard.cream-yellow-pro-back":9.498,"keyboard.cream-yellow-pro-shift":11.013,"keyboard.gateron-red-key":9.122,"keyboard.gateron-red-space":9.836,"keyboard.gateron-red-enter":9.464,"keyboard.gateron-red-back":9.882,"keyboard.gateron-red-shift":11.284,"keyboard.tealios-key":24.217,"keyboard.tealios-space":20.369,"keyboard.tealios-enter":27.205,"keyboard.tealios-back":26.893,"keyboard.tealios-shift":37.502,"keyboard.nk-cream-key":40,"keyboard.nk-cream-space":15.74,"keyboard.nk-cream-enter":17.931,"keyboard.nk-cream-back":13.446,"keyboard.nk-cream-shift":27.511,"switch2.holy-panda-key":5.105,"keyboard.oil-king-key":33.733,"keyboard.oil-king-space":25.786,"keyboard.oil-king-enter":31.506,"keyboard.oil-king-back":40,"keyboard.oil-king-shift":40,"switch2.pulse-key":7.917,"switch2.pulse-space":5.091,"switch2.pulse-enter":8.298,"switch2.pulse-back":9.147,"switch2.pulse-shift":17.714,"switch2.clicky-pink-key":6.855,"switch2.clicky-pink-space":2.571,"switch2.clicky-pink-enter":5.362,"switch2.clicky-pink-back":4.75,"switch2.clicky-pink-shift":5.224,"switch2.gateron-brown-key":6.61,"switch2.gateron-brown-space":7.974,"switch2.gateron-brown-enter":8.716,"switch2.gateron-brown-back":8.738,"switch2.gateron-brown-shift":9.643,"switch2.gateron-blue-key":1.937,"switch2.gateron-blue-space":2.723,"switch2.gateron-blue-enter":2.94,"switch2.gateron-blue-back":3.026,"switch2.gateron-blue-shift":5.783,"switch2.holy-panda-space":6.357,"switch2.holy-panda-enter":12.125,"switch2.holy-panda-back":9.491,"switch2.holy-panda-shift":15.262,"switch2.boba-u4t-key":14.829,"switch2.boba-u4t-space":12.26,"switch2.boba-u4t-enter":20.666,"switch2.boba-u4t-back":18.773,"switch2.boba-u4t-shift":36.152,"switch2.box-navy-key":2.351,"switch2.box-navy-space":2.701,"switch2.box-navy-enter":6.381,"switch2.box-navy-back":3.196,"switch2.box-navy-shift":4.158,"switch2.buckling-spring-key":2.456,"switch2.buckling-spring-space":2.625,"switch2.buckling-spring-enter":3.089,"switch2.buckling-spring-back":2.797,"switch2.buckling-spring-shift":2.906,"switch2.topre-classic-key":40,"switch2.topre-classic-space":25.761,"switch2.topre-classic-enter":40,"switch2.topre-classic-back":40,"switch2.topre-classic-shift":40,"switch2.skcm-blue-key":7.632,"switch2.skcm-blue-space":14.693,"switch2.skcm-blue-enter":11.65,"switch2.skcm-blue-back":10.023,"switch2.skcm-blue-shift":20.475};
addSounds(rows, GAINS);

function playKey(sw, kind, pan = 0, mode = "auto") {
  const key = (KB[sw] ? (KB[sw].t === "linear" ? "keyboard." : "switch2.") : "keys2.") + sw + "-" + kind, s = SOUNDS[key]; if (!s) return;
  const j = settings.randomPitch ? 1 + (Math.random() * 2 - 1) * Math.min(settings.variation, .02) : 1;
  begin(s.gain, settings.pitch * j);
  try { kb(sw, kind, pan, mode); } finally { setForce(null); }
}
const playKeyUp = (sw, kind, pan = 0) => playKey(sw, kind, pan, "up");

export { playKey, playKeyUp, switches };
