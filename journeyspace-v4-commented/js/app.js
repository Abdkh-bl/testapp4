// JourneySpace frontend demo. Data is stored locally until PHP/MySQL integration.
// Sections: data, helpers, authentication, navigation, posts, and page rendering.


(()=>{
    'use strict';

    const seed={users:[{id:1,name:'Alex Morgan',email:'alex@example.test',password:'demo123',role:'user',interests:['Travel','Music','Photography'],photo:'',bio:'Collecting little moments.'},{id:2,name:'Sam Rivera',email:'sam@example.test',password:'demo123',role:'user',interests:['Art','Music','Books'],photo:'',bio:'Making things.'},{id:3,name:'Taylor Admin',email:'admin@example.test',password:'admin123',role:'admin',interests:['Technology','Travel','Cinema'],photo:'',bio:'Community moderator.'}],journeys:[{id:1,userId:1,title:'Little adventures',description:'Places and memories',visibility:'public'},{id:2,userId:2,title:'Creative days',description:'Art and inspiration',visibility:'public'}],posts:[{id:1,userId:2,journeyId:2,text:'What music is inspiring you today?',type:'text',media:'',likes:[1],comments:[],date:'2026-12-21'},{id:2,userId:1,journeyId:1,text:'Every small adventure deserves a story.',type:'text',media:'',likes:[],comments:[],date:'2026-12-22'}],invites:[]};

    const KEY='journeyspace-v4';
    let db;
    try{
        db=JSON.parse(localStorage.getItem(KEY))||structuredClone(seed)
    }catch{
        db=structuredClone(seed)
    }
    ;
    let uid=Number(sessionStorage.getItem('js-user-v4'))||0,view='home',selected=[],notice='',search='',opened=new Set();
    const app=document.getElementById('app'),$=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
    const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const save=()=>{
        try{
            localStorage.setItem(KEY,JSON.stringify(db));
            return true
        }catch{
            alert('Browser storage full. Try a smaller media file.');
            return false
        }
    };
    const me=()=>db.users.find(u=>u.id===uid),who=id=>db.users.find(u=>u.id===id)||{name:'Unknown',photo:'',interests:[]},next=a=>Math.max(0,...a.map(x=>x.id))+1;
    const today=()=>{
        const d=new Date();
        return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
    };
    const day=s=>{
        const [y,m,d]=s.split('-').map(Number);
        return Math.floor(Date.UTC(y,m-1,d)/86400000)
    };
    const streak=id=>{
        const days=[...new Set(db.posts.filter(p=>p.userId===id).map(p=>p.date))].sort((a,b)=>day(b)-day(a));
        if(!days.length||day(today())-day(days[0])>1)return 0;
        let n=1;
        for(let i=1;i<days.length&&day(days[i-1])-day(days[i])===1;i++)n++;
        return n
    };
    const badge=u=>u.role==='admin'?'<span class="badge admin">Moderator</span>':db.posts.filter(p=>p.userId===u.id).length>=2?'<span class="badge creator">Creator</span>':'<span class="badge">Explorer</span>';
    const avatar=(u,big=false)=>u.photo?`<img class="avatar ${big?'big':''}" src="${esc(u.photo)}" alt="${esc(u.name)} profile picture">`:`<div class="avatar ${big?'big':''}">${esc(u.name.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join(''))}</div>`;
    const interests=['Travel','Music','Photography','Art','Technology','Gaming','Books','Food','Fitness','Cinema','Nature','Fashion','Science','Sports','Design','Writing','Cooking','History'];
    const go=v=>{
        view=v;
        notice='';
        if(v!=='explore')search='';
        if(v!=='home'&&v!=='explore')opened.clear();
        render();
        window.scrollTo(0,0)
    };
    const msg=s=>{
        notice=s;
        render()
    };
    const theme=()=>localStorage.getItem('js-theme')||'system';
    const applyTheme=()=>{
        const t=theme();
        document.documentElement.dataset.theme=t==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t
    };
    applyTheme();
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{
        if(theme()==='system')applyTheme()
    });

    
    // Registration, login and the required interest-selection screen.
    function auth(){
        const signup=view==='register',choose=view==='interests';
        app.innerHTML=`<div class="auth"><div class="authbox"><div class="logo">journey<span>space.</span></div><h1>${choose?'Choose your interests':signup?'Create an account':'Welcome back'}</h1><p class="muted">${choose?'Select at least 3 interests to continue.':signup?'Share stories, music, and moments.':'Your stories, sounds, and journeys.'}</p>${notice?`<div class="notice error">${esc(notice)}</div>`:''}${choose?`<p class="small">${selected.length} selected · minimum 3</p><div class="chips">${interests.map(t=>`<button type="button" class="chip ${selected.includes(t)?'selected':''}" data-interest="${t}" aria-pressed="${selected.includes(t)}">${t}</button>`).join('')}</div><button class="btn" id="finish" ${selected.length<3?'disabled':''}>Continue</button>`:`<form id="authform">${signup?'<div class="field"><label for="name">Name</label><input id="name" name="name" maxlength="60" required></div>':''}<div class="field"><label for="email">Email</label><input id="email" name="email" type="email" required></div><div class="field"><label for="password">Password</label><input id="password" name="password" type="password" minlength="6" required></div><button class="btn">${signup?'Sign up':'Log in'}</button></form><p><button class="link" id="switch">${signup?'Already have an account? Log in':'Create an account'}</button></p><p class="small">Demo: alex@example.test / demo123<br>Admin: admin@example.test / admin123</p>`}</div></div>`;
        $('#switch')?.addEventListener('click',()=>go(signup?'login':'register'));
        all('[data-interest]').forEach(b=>b.onclick=()=>{
            selected=selected.includes(b.dataset.interest)?selected.filter(x=>x!==b.dataset.interest):[...selected,b.dataset.interest];
            render()
        });
        $('#finish')?.addEventListener('click',()=>{
            if(selected.length<3)return;
            me().interests=[...selected];
            save();
            go('home')
        });
        $('#authform')?.addEventListener('submit',e=>{
            e.preventDefault();
            const f=new FormData(e.target),email=String(f.get('email')).trim().toLowerCase(),password=String(f.get('password'));
            if(signup){
                const name=String(f.get('name')).trim();
                if(!name)return msg('Name cannot be blank.');
                if(db.users.some(u=>u.email===email))return msg('Email already registered.');
                const u={id:next(db.users),name,email,password,role:'user',interests:[],photo:'',bio:''};
                db.users.push(u);
                uid=u.id;
                sessionStorage.setItem('js-user-v4',uid);
                save();
                selected=[];
                go('interests')
            }else{
                const u=db.users.find(u=>u.email===email&&u.password===password);
                if(!u)return msg('Incorrect credentials.');
                uid=u.id;
                sessionStorage.setItem('js-user-v4',uid);
                selected=[...u.interests];
                go(u.interests.length<3?'interests':'home')
            }
        })
    }

    const navs=[['home','⌂ Feed'],['explore','⌕ Explore'],['journeys','▤ Journeys'],['post','＋ New post'],['invitations','✉ Invitations'],['profile','◉ Profile'],['settings','⚙ Settings']];
    const pending=()=>db.invites.filter(i=>i.to===uid&&i.status==='pending').length;
    
    // Shows Invite, Invited, Connected or Respond based on invitation status.
    function inviteButton(other){
        const i=db.invites.find(i=>(i.from===uid&&i.to===other)||(i.to===uid&&i.from===other));
        if(!i)return `<button class="btn alt" data-invite="${other}">Invite</button>`;
        if(i.status==='accepted')return '<button class="btn alt" disabled>Connected</button>';
        if(i.status==='declined')return '<button class="btn alt" disabled>Declined</button>';
        return i.from===uid?'<button class="btn alt" disabled>Invited</button>':'<button class="btn alt" data-go="invitations">Respond</button>'
    }

    
    // Shared navigation and responsive page layout.
    function frame(){
        const links=[...navs,...(me().role==='admin'?[['admin','⚑ Moderation']]:[])];
        const linkHTML=([k,t])=>`<button data-go="${k}" class="${view===k?'active':''}">${t}${k==='invitations'&&pending()?` <span class="unread">${pending()}</span>`:''}</button>`;
        app.innerHTML=`<div class="layout"><aside class="side"><div class="logo">journey<span>space.</span></div><nav class="nav">${links.map(linkHTML).join('')}</nav><p class="small" style="margin-top:30px">Create. Connect. Keep going.</p></aside><main class="main"><div class="heading"><h1>${({home:'Your feed',explore:'Discover',journeys:'My journeys',post:'New publication',invitations:'Invitations',profile:'My profile',edit:'Edit profile',newjourney:'Create journey',settings:'Settings',admin:'Moderation'})[view]||'JourneySpace'}</h1><span class="small">JourneySpace</span></div>${notice?`<div class="notice" role="status">${esc(notice)}</div>`:''}<div id="content"></div></main><aside class="aside"><div class="card row">${avatar(me())}<div><strong>${esc(me().name)}</strong><div>${badge(me())}</div></div></div><h3>People to discover</h3><div class="card">${db.users.filter(u=>u.id!==uid&&u.role!=='admin').map(u=>`<div class="row">${avatar(u)}<div style="flex:1"><div class="name">${esc(u.name)}</div>${badge(u)}</div>${inviteButton(u.id)}</div>`).join('')||'<p class="small">No people yet.</p>'}</div><p class="small">Demo data stays in this browser.</p></aside></div><nav class="mobile">${links.map(linkHTML).join('')}</nav>`;
        all('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
        all('[data-invite]').forEach(b=>b.onclick=()=>{
            const to=Number(b.dataset.invite);
            if(db.invites.some(i=>(i.from===uid&&i.to===to)||(i.to===uid&&i.from===to)))return;
            db.invites.push({id:next(db.invites),from:uid,to,status:'pending'});
            save();
            msg('Invitation sent. Check Invitations for its status.')
        })
    }

    
    // Creates a post card with its media, reactions and comments.
    function postHTML(p){
        const a=who(p.userId),j=db.journeys.find(j=>j.id===p.journeyId);
        return `<article class="card"><div class="row between"><div class="row">${avatar(a)}<div><div class="name">${esc(a.name)} ${badge(a)}</div><div class="small">${esc(j?.title||'Journey')} · ${esc(p.date)}</div></div></div><div class="post-menu">${p.userId===uid||me().role==='admin'?`<button class="btn danger" data-deletepost="${p.id}">Delete</button>`:''}</div></div><p class="posttext">${esc(p.text)}</p>${p.type==='image'&&p.media?`<img class="postimage" src="${esc(p.media)}" alt="Post photo">`:p.type==='music'&&p.media?`<audio controls src="${esc(p.media)}"></audio>`:''}<div class="actions"><button data-like="${p.id}" class="${p.likes.includes(uid)?'on':''}">♥ ${p.likes.length} Likes</button><button data-toggle="${p.id}" aria-expanded="${opened.has(p.id)}">◌ ${p.comments.length} Comments</button></div><div class="comments ${opened.has(p.id)?'':'hide'}" id="comments-${p.id}">${p.comments.map(c=>`<div class="comment"><strong>${esc(who(c.userId).name)}</strong>: ${esc(c.text)}</div>`).join('')}<form class="row" data-comment="${p.id}"><input class="search" name="text" maxlength="300" required placeholder="Write a comment" aria-label="Comment"><button class="btn">Send</button></form></div></article>`
    }

    
    // Handles likes, comments and deletion without losing the current search.
    function bindPosts(){
        all('[data-like]').forEach(b=>b.onclick=()=>{
            const p=db.posts.find(x=>x.id===Number(b.dataset.like));
            p.likes=p.likes.includes(uid)?p.likes.filter(x=>x!==uid):[...p.likes,uid];
            save();
            render()
        });
        all('[data-toggle]').forEach(b=>b.onclick=()=>{
            const id=Number(b.dataset.toggle);
            opened.has(id)?opened.delete(id):opened.add(id);
            render()
        });
        all('[data-comment]').forEach(f=>f.onsubmit=e=>{
            e.preventDefault();
            const id=Number(f.dataset.comment),text=String(new FormData(f).get('text')).trim();
            if(!text)return;
            db.posts.find(p=>p.id===id).comments.push({userId:uid,text});
            opened.add(id);
            save();
            render()
        });
        all('[data-deletepost]').forEach(b=>b.onclick=()=>{
            const id=Number(b.dataset.deletepost),p=db.posts.find(x=>x.id===id);
            if(!p||(p.userId!==uid&&me().role!=='admin')||!confirm('Delete this post?'))return;
            db.posts=db.posts.filter(x=>x.id!==id);
            save();
            msg('Post deleted.')
        })
    }

    
    // Displays the selected page and connects its buttons to JavaScript.
    function render(){
        if(!uid||!me()){
            view=view==='register'?'register':'login';
            return auth()
        }
        if(me().interests.length<3&&view!=='interests'){
            view='interests';
            selected=[...me().interests]
        }
        if(view==='interests')return auth();
        frame();
        const c=$('#content');
        if(view==='home'||view==='explore'){
            const visible=db.posts.filter(p=>{
                const j=db.journeys.find(j=>j.id===p.journeyId);
                return j&&(j.visibility==='public'||j.userId===uid)
            }).sort((a,b)=>b.id-a.id),filtered=()=>visible.filter(p=>[p.text,who(p.userId).name,db.journeys.find(j=>j.id===p.journeyId)?.title].join(' ').toLowerCase().includes(search.toLowerCase()));
            c.innerHTML=`${view==='home'?`<section class="hero"><h2>Make every day count.</h2><p>Your publishing streak: <strong>${streak(uid)} day${streak(uid)===1?'':'s'}</strong>. Share a story, photo, or song to keep your momentum.</p><button class="btn" data-go="post">＋ Share a moment</button></section>`:`<div class="field"><label for="search">Search stories and people</label><input id="search" class="search" value="${esc(search)}" placeholder="Search the community..."></div>`}<div id="feed">${filtered().map(postHTML).join('')||'<div class="empty">No matching publications.</div>'}</div>`;
            $('#search')?.addEventListener('input',e=>{
                search=e.target.value;
                $('#feed').innerHTML=filtered().map(postHTML).join('')||'<div class="empty">No matches.</div>';
                bindPosts()
            });
            bindPosts()
        }else if(view==='journeys'){
            const list=db.journeys.filter(j=>j.userId===uid);
            c.innerHTML=`<div class="row between" style="margin-bottom:18px"><p class="muted">Collections of your moments.</p><button class="btn" data-go="newjourney">New journey</button></div><div class="grid">${list.map(j=>`<div class="journey"><span class="badge">${esc(j.visibility)}</span><h3>${esc(j.title)}</h3><p class="muted">${esc(j.description)}</p><p class="small">${db.posts.filter(p=>p.journeyId===j.id).length} posts</p><div class="row"><button class="btn alt" data-visibility="${j.id}">Visibility</button><button class="btn danger" data-deletejourney="${j.id}">Delete</button></div></div>`).join('')||'<p class="empty">No journeys yet.</p>'}</div>`;
            all('[data-visibility]').forEach(b=>b.onclick=()=>{
                const j=db.journeys.find(j=>j.id===Number(b.dataset.visibility));
                j.visibility=j.visibility==='public'?'private':'public';
                save();
                render()
            });
            all('[data-deletejourney]').forEach(b=>b.onclick=()=>{
                const id=Number(b.dataset.deletejourney);
                if(!confirm('Delete this journey and its posts?'))return;
                db.journeys=db.journeys.filter(j=>j.id!==id);
                db.posts=db.posts.filter(p=>p.journeyId!==id);
                save();
                msg('Journey deleted.')
            })
        }else if(view==='newjourney'){
            c.innerHTML=`<form id="journeyform" class="card form"><div class="field"><label>Title</label><input name="title" maxlength="70" required></div><div class="field"><label>Description</label><textarea name="description" maxlength="400"></textarea></div><div class="field"><label>Visibility</label><select name="visibility"><option value="public">Public</option><option value="private">Private</option></select></div><button class="btn">Create journey</button></form>`;
            $('#journeyform').onsubmit=e=>{
                e.preventDefault();
                const f=new FormData(e.target),title=String(f.get('title')).trim();
                if(!title)return alert('Enter a title.');
                db.journeys.push({id:next(db.journeys),userId:uid,title,description:String(f.get('description')).trim(),visibility:String(f.get('visibility'))});
                save();
                go('journeys')
            }
        }else if(view==='post'){
            const list=db.journeys.filter(j=>j.userId===uid);
            c.innerHTML=list.length?`<form class="card form" id="postform"><p class="muted">Publish into one of your existing journeys.</p><div class="field"><label>Journey</label><select name="journey">${list.map(j=>`<option value="${j.id}">${esc(j.title)}</option>`).join('')}</select></div><div class="field"><label>Caption</label><textarea name="text" maxlength="1500" placeholder="What's your story?"></textarea></div><div class="field"><label>Post type</label><select name="type" id="type"><option value="text">Text</option><option value="image">Photo</option><option value="music">Music / audio</option></select></div><div class="field hide" id="upload"><label>Attach file (max 1 MB)</label><input id="media" type="file" name="media"></div><button class="btn">Publish</button></form>`:'<div class="card"><p>Create a journey first in the Journeys tab.</p><button class="btn" data-go="journeys">Go to Journeys</button></div>';
            $('#type')?.addEventListener('change',e=>{
                const t=e.target.value;
                $('#upload').classList.toggle('hide',t==='text');
                $('#media').accept=t==='image'?'image/*':t==='music'?'audio/*':'';
                $('#media').required=t!=='text';
                $('#media').value=''
            });
            $('#postform')?.addEventListener('submit',async e=>{
                e.preventDefault();
                const f=new FormData(e.target),text=String(f.get('text')).trim(),type=String(f.get('type')),file=$('#media').files[0],journeyId=Number(f.get('journey'));
                if(!list.some(j=>j.id===journeyId))return;
                if(type==='text'&&!text)return alert('Text posts cannot be blank.');
                if(type!=='text'&&!file)return alert('Attach a file.');
                let media='';
                if(type!=='text'){
                    if(file.size>1024*1024)return alert('Choose a file under 1 MB.');
                    if(!(type==='image'?file.type.startsWith('image/'):file.type.startsWith('audio/')))return alert('Wrong media type.');
                    media=await new Promise((resolve,reject)=>{
                        const r=new FileReader();
                        r.onload=()=>resolve(r.result);
                        r.onerror=reject;
                        r.readAsDataURL(file)
                    })
                }
                db.posts.push({id:next(db.posts),userId:uid,journeyId,text,type,media,likes:[],comments:[],date:today()});
                if(!save()){
                    db.posts.pop();
                    return
                }
                go('home')
            })
        }else if(view==='invitations'){
            const incoming=db.invites.filter(i=>i.to===uid),outgoing=db.invites.filter(i=>i.from===uid);
            c.innerHTML=`<div class="card"><h2>Received (${incoming.length})</h2>${incoming.map(i=>`<div class="row between" style="margin:12px 0"><div class="row">${avatar(who(i.from))}<div><strong>${esc(who(i.from).name)}</strong><div class="small">${esc(i.status)}</div></div></div>${i.status==='pending'?`<div class="row"><button class="btn" data-accept="${i.id}">Accept</button><button class="btn danger" data-decline="${i.id}">Decline</button></div>`:''}</div>`).join('')||'<p class="muted">No invitations received.</p>'}</div><div class="card"><h2>Sent (${outgoing.length})</h2>${outgoing.map(i=>`<div class="row between"><span>${esc(who(i.to).name)}</span><span class="badge">${esc(i.status)}</span></div>`).join('')||'<p class="muted">No invitations sent.</p>'}</div>`;
            all('[data-accept]').forEach(b=>b.onclick=()=>{
                db.invites.find(i=>i.id===Number(b.dataset.accept)).status='accepted';
                save();
                msg('Invitation accepted.')
            });
            all('[data-decline]').forEach(b=>b.onclick=()=>{
                db.invites.find(i=>i.id===Number(b.dataset.decline)).status='declined';
                save();
                msg('Invitation declined.')
            })
        }else if(view==='profile'){
            const posts=db.posts.filter(p=>p.userId===uid);
            c.innerHTML=`<div class="card"><div class="row">${avatar(me(),true)}<div><h2>${esc(me().name)}</h2>${badge(me())}<p class="muted">${esc(me().bio||'Share your story.')}</p></div></div><div class="stats"><div class="stat"><strong>${streak(uid)}</strong>Day streak</div><div class="stat"><strong>${db.journeys.filter(j=>j.userId===uid).length}</strong>Journeys</div><div class="stat"><strong>${posts.length}</strong>Posts</div></div><p><strong>Interests:</strong> ${esc(me().interests.join(' · '))}</p><button class="btn alt" data-go="edit">Edit profile</button><div class="divider"></div><button class="btn danger" id="logout">Log out</button></div><h2>My posts</h2>${posts.map(postHTML).join('')||'<div class="empty">No posts yet.</div>'}`;
            $('#logout').onclick=()=>{
                uid=0;
                sessionStorage.removeItem('js-user-v4');
                go('login')
            };
            bindPosts()
        }else if(view==='edit'){
            selected=[...me().interests];
            c.innerHTML=`<form class="card form" id="editform"><div class="row">${avatar(me(),true)}<p class="muted">Make your profile yours.</p></div><div class="field"><label>Profile picture (max 1 MB)</label><input type="file" name="photo" accept="image/*"></div><div class="field"><label>Name</label><input name="name" maxlength="60" required value="${esc(me().name)}"></div><div class="field"><label>Bio</label><textarea name="bio" maxlength="240">${esc(me().bio)}</textarea></div><div class="field"><label>Interests (at least 3)</label><p class="small" id="count">${selected.length} selected</p><div class="chips">${interests.map(t=>`<button type="button" class="chip ${selected.includes(t)?'selected':''}" data-editinterest="${t}" aria-pressed="${selected.includes(t)}">${t}</button>`).join('')}</div></div><button class="btn">Save profile</button></form>`;
            all('[data-editinterest]').forEach(b=>b.onclick=()=>{
                const t=b.dataset.editinterest;
                selected=selected.includes(t)?selected.filter(x=>x!==t):[...selected,t];
                b.classList.toggle('selected',selected.includes(t));
                b.setAttribute('aria-pressed',selected.includes(t));
                $('#count').textContent=selected.length+' selected'
            });
            $('#editform').onsubmit=async e=>{
                e.preventDefault();
                const f=new FormData(e.target),name=String(f.get('name')).trim(),file=f.get('photo');
                if(!name)return alert('Name cannot be blank.');
                if(selected.length<3)return alert('Choose at least 3 interests.');
                if(file&&file.size&&(file.size>1024*1024||!file.type.startsWith('image/')))return alert('Choose an image under 1 MB.');
                let photo=me().photo;
                if(file&&file.size)photo=await new Promise((resolve,reject)=>{
                    const r=new FileReader();
                    r.onload=()=>resolve(r.result);
                    r.onerror=reject;
                    r.readAsDataURL(file)
                });
                const old={...me()};
                Object.assign(me(),{name,bio:String(f.get('bio')).trim(),interests:[...selected],photo});
                if(!save()){
                    Object.assign(me(),old);
                    return
                }
                go('profile')
            }
        }else if(view==='settings'){
            c.innerHTML=`<div class="card form"><h2>Appearance</h2><p class="muted">Choose a comfortable theme. System follows your device setting.</p><div class="theme-options">${[['light','☀ Light'],['dark','☾ Dark'],['system','◐ System']].map(([v,t])=>`<button type="button" data-theme="${v}" class="${theme()===v?'selected':''}" aria-pressed="${theme()===v}">${t}</button>`).join('')}</div><div class="divider"></div><h3>Account</h3><p class="small">Your theme choice is saved in this browser. For account changes, visit your Profile.</p><button class="btn alt" data-go="profile">Go to Profile</button></div>`;
            all('[data-theme]').forEach(b=>b.onclick=()=>{
                localStorage.setItem('js-theme',b.dataset.theme);
                applyTheme();
                render()
            })
        }else if(view==='admin'){
            if(me().role!=='admin')return go('home');
            c.innerHTML=`<div class="card"><h2>Users</h2>${db.users.map(u=>`<p>${esc(u.name)} · ${esc(u.email)} ${badge(u)}</p>`).join('')}</div><h2>Moderate posts</h2>${db.posts.map(postHTML).join('')}`;
            bindPosts()
        }
        all('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))
    }
    render();

})();

