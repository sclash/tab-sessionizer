"use strict";(()=>{var zs=Object.defineProperty;var m=(e,t)=>()=>(e&&(t=e(e=0)),t);var C=(e,t)=>{for(var s in t)zs(e,s,{get:t[s],enumerable:!0})};var L={};C(L,{getActiveSession:()=>J,getCommandBuffer:()=>$s,getCurrentWindowId:()=>k,getFiltered:()=>S,getFilteredTabs:()=>$,getFocusedSession:()=>B,getMode:()=>Ye,getMovingTab:()=>Xe,getOpenSessionIds:()=>Je,getSearchResults:()=>A,getSelectSessionFor:()=>le,getSelected:()=>f,getSessions:()=>N,getSortBy:()=>D,getView:()=>T,getVisible:()=>je,setActiveSession:()=>ce,setCommandBuffer:()=>et,setCurrentWindowId:()=>Us,setFiltered:()=>q,setFilteredTabs:()=>de,setFocusedSession:()=>W,setMode:()=>_,setMovingTab:()=>pe,setOpenSessionIds:()=>st,setSearchResults:()=>K,setSelectSessionFor:()=>tt,setSelected:()=>v,setSessions:()=>U,setSortBy:()=>Qe,setView:()=>P,setVisible:()=>Ze});var At,Ot,Ht,Rt,Bt,Ft,Dt,Pt,Vt,qt,Wt,zt,$t,Ut,Kt,Gt,je,N,S,$,A,f,Ye,T,B,D,$s,k,J,le,Xe,Je,Ze,U,q,de,K,v,_,P,W,Qe,et,Us,ce,tt,pe,st,E=m(()=>{"use strict";At=!1,Ot=[],Ht=[],Rt=null,Bt=[],Ft=0,Dt="normal",Pt="sessions",Vt=null,qt="recent",Wt="",zt=null,$t=null,Ut=null,Kt=null,Gt=[],je=()=>At,N=()=>Ot,S=()=>Ht,$=()=>Rt,A=()=>Bt,f=()=>Ft,Ye=()=>Dt,T=()=>Pt,B=()=>Vt,D=()=>qt,$s=()=>Wt,k=()=>zt,J=()=>$t,le=()=>Ut,Xe=()=>Kt,Je=()=>Gt,Ze=e=>{At=e},U=e=>{Ot=e},q=e=>{Ht=e},de=e=>{Rt=e},K=e=>{Bt=e},v=e=>{Ft=e},_=e=>{Dt=e},P=e=>{Pt=e},W=e=>{Vt=e},Qe=e=>{qt=e},et=e=>{Wt=e},Us=e=>{zt=e},ce=e=>{$t=e},tt=e=>{Ut=e},pe=e=>{Kt=e},st=e=>{Gt=e}});var _e={};C(_e,{createShadowRoot:()=>Ks,destroyShadowRoot:()=>rt,getOverlayEl:()=>Gs,getShadowRoot:()=>p,setOverlayEl:()=>js});function Ks(){let e=document.createElement("div");return e.id="tab-sessionizer-host",document.body.appendChild(e),Ie=e.attachShadow({mode:"closed"}),Ie}function p(){return Ie}function Gs(){return ot}function js(e){ot=e}function rt(){let e=document.getElementById("tab-sessionizer-host");e&&e.remove(),Ie=null,ot=null}var Ie,ot,M=m(()=>{"use strict";Ie=null,ot=null});function u(e){return new Promise((t,s)=>{chrome.runtime.sendMessage(e,o=>{let r=chrome.runtime.lastError;r!=null?s(new Error(r.message)):o===void 0?s(new Error(`No response from background for message type: ${e.type}`)):t(o)})})}var jt=m(()=>{"use strict"});var ue={};C(ue,{onPush:()=>Ys,registerPushListener:()=>Xs,sendMessage:()=>u});function Ys(e){Yt.push(e)}function Xs(){chrome.runtime.onMessage.addListener(e=>{for(let t of Yt)t(e)})}var Yt,G=m(()=>{"use strict";jt();Yt=[]});function Xt(){return`
            :host {
                /* theme/Theme.qml \u2014 matte-black palette */
                --bg:              ${g.bg};
                --bg-alt:          ${g.bgAlt};
                --fg:              ${g.fg};
                --fg-muted:        ${g.fgMuted};
                --fg-dim:          ${g.fgDim};
                --fg-bright:       ${g.fgBright};
                --border:          ${g.border};
                --border-active:   ${g.borderActive};
                --border-selected: ${g.borderSelected};
                --warning:         ${g.warning};
                --critical:        ${g.critical};
                --bg-critical:     ${g.bgCritical};
                --overlay:         ${g.overlay};

                --radius:          7px;
                --radius-sm:       4px;
                --border-width:    1px;

                --pad-xs: 4px;
                --pad-s:  6px;
                --pad-m:  10px;
                --pad-l:  16px;
                --gap-s:  6px;
                --gap-m:  10px;

                --font: "JetBrainsMono Nerd Font", "JetBrains Mono", monospace;
                --font-size: 14px;
                --font-size-small: 11px;
                --dur-fast: 120ms;
                --dur: 220ms;
                --ease: cubic-bezier(0.215, 0.61, 0.355, 1);
            }

            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            .overlay {
                position: fixed;
                inset: 0;
                z-index: 2147483646;
                background: var(--overlay);
                pointer-events: none;
            }

            .container {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                z-index: 2147483647;
                font-family: var(--font);
                font-size: var(--font-size);
                line-height: 1.45;
                color: var(--fg);
                text-align: left;
                -webkit-font-smoothing: antialiased;
            }

            .palette {
                position: relative;
                background: var(--bg);
                border: var(--border-width) solid var(--border-active);
                border-radius: var(--radius);
                width: min(600px, calc(100vw - 32px));
                max-height: min(560px, calc(100vh - 48px));
                display: flex;
                flex-direction: column;
                overflow: hidden;
                animation: palette-in var(--dur-fast) var(--ease);
            }

            @keyframes palette-in {
                from { opacity: 0; transform: translateY(4px); }
                to   { opacity: 1; transform: translateY(0); }
            }

            /* \u2500\u2500 Header \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: var(--gap-m);
                padding: var(--pad-m) var(--pad-m) var(--pad-s);
                border-bottom: var(--border-width) solid var(--border);
                flex-shrink: 0;
            }

            .header-left {
                display: flex;
                align-items: center;
                gap: var(--gap-s);
                min-width: 0;
            }

            .header-title {
                font-size: var(--font-size-small);
                font-weight: 600;
                color: var(--fg-muted);
                text-transform: uppercase;
                letter-spacing: 1.2px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .active-session-badge {
                display: none;
                font-size: 10px;
                padding: 2px 6px;
                background: transparent;
                color: var(--fg-bright);
                border: var(--border-width) solid var(--border-selected);
                border-radius: var(--radius-sm);
                letter-spacing: 0.4px;
                white-space: nowrap;
                flex-shrink: 0;
            }

            .header-right {
                display: flex;
                align-items: center;
                gap: var(--pad-s);
                flex-shrink: 0;
            }

            .mode-indicator,
            .view-indicator {
                font-size: 10px;
                line-height: 1;
                padding: 4px 7px;
                border: var(--border-width) solid var(--border);
                border-radius: var(--radius-sm);
                font-weight: 600;
                letter-spacing: 1px;
                color: var(--fg-muted);
                background: transparent;
                transition: color var(--dur-fast) var(--ease),
                            background-color var(--dur-fast) var(--ease),
                            border-color var(--dur-fast) var(--ease);
            }

            .view-indicator {
                color: var(--fg-dim);
            }

            .mode-indicator.insert {
                background: var(--fg-bright);
                border-color: var(--fg-bright);
                color: #000000;
            }

            /* \u2500\u2500 Search field \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .search-wrapper {
                position: relative;
                display: flex;
                align-items: center;
                flex-shrink: 0;
                margin: var(--pad-m);
                margin-bottom: var(--pad-s);
                border: var(--border-width) solid var(--border-active);
                border-radius: var(--radius);
                background: transparent;
                transition: border-color var(--dur-fast) var(--ease);
            }

            .search-wrapper:focus-within,
            .search-wrapper:has(input.insert-mode) {
                border-color: var(--border-selected);
            }

            .search-wrapper:has(input.insert-mode) .search-icon {
                color: var(--fg);
            }

            .search-icon {
                position: absolute;
                left: 12px;
                top: 50%;
                transform: translateY(-50%);
                width: 16px;
                text-align: center;
                font-size: 15px;
                line-height: 1;
                color: var(--fg-muted);
                pointer-events: none;
            }

            input {
                flex: 1;
                width: 100%;
                min-width: 0;
                background: transparent;
                border: none;
                padding: 11px 12px;
                font-family: var(--font);
                font-size: var(--font-size);
                line-height: 20px;
                color: var(--fg);
                outline: none;
            }

            .palette > .search-wrapper input,
            .palette > .search-wrapper pre.caret-block {
                padding-left: 36px;
            }

            input::placeholder {
                color: var(--fg-dim);
            }

            input.insert-mode {
                caret-color: transparent;
                color: transparent;
            }

            input.insert-mode::placeholder {
                color: transparent;
            }

            pre.caret-block {
                display: none;
                position: absolute;
                inset: 0;
                padding: 11px 12px;
                font-family: var(--font);
                font-size: var(--font-size);
                line-height: 20px;
                color: var(--fg);
                white-space: pre;
                overflow: hidden;
                pointer-events: none;
                background: transparent;
                margin: 0;
            }

            input.insert-mode ~ pre.caret-block {
                display: block;
            }

            pre.caret-block > span {
                background-color: var(--fg-bright);
                color: #000000;
            }

            /* \u2500\u2500 List \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            ul {
                list-style: none;
                position: relative;
                flex: 1 1 auto;
                min-height: 0;
                max-height: 360px;
                overflow-y: auto;
                overflow-x: hidden;
                padding: var(--pad-s);
                scrollbar-gutter: stable;
            }

            li {
                display: flex;
                align-items: center;
                padding: 8px 10px;
                gap: var(--gap-m);
                cursor: pointer;
                border-radius: var(--radius);
                border: var(--border-width) solid transparent;
                background: transparent;
                transition: background-color var(--dur-fast) var(--ease),
                            border-color var(--dur-fast) var(--ease);
            }

            li:hover {
                background: var(--bg-alt);
            }

            li.active {
                background: var(--bg-alt);
                border-color: var(--border-selected);
            }

            li.empty-message {
                color: var(--fg-dim);
                justify-content: center;
                cursor: default;
                font-size: var(--font-size-small);
                padding: 24px var(--pad-m);
            }

            li.empty-message:hover {
                background: transparent;
                border-color: transparent;
            }

            .session-info,
            .tab-info {
                flex: 1;
                min-width: 0;
            }

            .session-name {
                font-size: var(--font-size);
                font-weight: 500;
                color: var(--fg);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                transition: color var(--dur-fast) var(--ease);
            }

            li.active .session-name {
                color: var(--fg-bright);
            }

            .session-meta {
                display: flex;
                align-items: center;
                gap: var(--gap-s);
                margin-top: 2px;
                font-size: var(--font-size-small);
                color: var(--fg-muted);
                white-space: nowrap;
                overflow: hidden;
            }

            .session-badge {
                display: none;
                font-size: 9px;
                line-height: 1;
                padding: 2px 5px;
                border-radius: 3px;
                border: var(--border-width) solid var(--border);
                font-weight: 600;
                letter-spacing: 0.8px;
                flex-shrink: 0;
            }

            .session-badge.active,
            .session-badge.open {
                display: inline-block;
            }

            .session-badge.active {
                color: var(--fg-bright);
                border-color: var(--border-selected);
            }

            .session-badge.open {
                color: var(--fg-muted);
                border-color: var(--border);
            }

            /* \u2500\u2500 Favicons \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .favicon {
                width: 18px;
                height: 18px;
                border-radius: 4px;
                flex-shrink: 0;
                object-fit: contain;
                border: var(--border-width) solid var(--border);
                background: var(--bg-alt);
            }

            .tab-preview {
                display: flex;
                align-items: center;
                gap: var(--pad-xs);
                flex-shrink: 0;
            }

            .tab-preview img {
                width: 16px;
                height: 16px;
                border-radius: 3px;
                object-fit: contain;
                border: var(--border-width) solid var(--border);
                background: var(--bg-alt);
            }

            .more-tabs {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                margin-left: var(--pad-xs);
            }

            .tab-title {
                font-size: var(--font-size);
                color: var(--fg);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            li.active .tab-title {
                color: var(--fg-bright);
            }

            .tab-url {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                margin-top: 2px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .session-tag {
                font-size: 10px;
                line-height: 1;
                padding: 3px 7px;
                background: transparent;
                color: var(--fg-muted);
                border: var(--border-width) solid var(--border-selected);
                border-radius: var(--radius-sm);
                letter-spacing: 0.4px;
                white-space: nowrap;
                flex-shrink: 0;
                max-width: 140px;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            /* \u2500\u2500 Custom scrollbar \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            ul::-webkit-scrollbar,
            .help-body::-webkit-scrollbar {
                width: 10px;
            }

            ul::-webkit-scrollbar-track,
            .help-body::-webkit-scrollbar-track {
                background: transparent;
                margin: var(--pad-xs) 0;
            }

            ul::-webkit-scrollbar-thumb,
            .help-body::-webkit-scrollbar-thumb {
                background-color: var(--border-active);
                background-clip: padding-box;
                border: 3px solid transparent;
                border-radius: 999px;
                transition: background-color var(--dur-fast) var(--ease);
            }

            ul:hover::-webkit-scrollbar-thumb,
            .help-body:hover::-webkit-scrollbar-thumb {
                background-color: var(--fg-dim);
            }

            ul::-webkit-scrollbar-thumb:hover,
            .help-body::-webkit-scrollbar-thumb:hover {
                background-color: var(--fg-muted);
                border-width: 2px;
            }

            ul::-webkit-scrollbar-corner,
            .help-body::-webkit-scrollbar-corner {
                background: transparent;
            }

            /* \u2500\u2500 Footer \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .footer {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: var(--gap-m);
                padding: var(--pad-s) var(--pad-m);
                border-top: var(--border-width) solid var(--border);
                flex-shrink: 0;
            }

            .footer-hints {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .sort-indicator {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                white-space: nowrap;
                flex-shrink: 0;
            }

            /* \u2500\u2500 Toast \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .toast {
                position: absolute;
                bottom: 52px;
                left: 50%;
                transform: translateX(-50%) translateY(6px);
                max-width: calc(100% - 32px);
                background: var(--bg);
                padding: var(--pad-s) var(--pad-m);
                border-radius: var(--radius);
                display: flex;
                align-items: center;
                gap: var(--gap-s);
                opacity: 0;
                transition: opacity var(--dur) var(--ease),
                            transform var(--dur) var(--ease);
                pointer-events: none;
                border: var(--border-width) solid var(--border-active);
                z-index: 5;
            }

            .toast.show {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }

            .toast .icon {
                width: 16px;
                height: 16px;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
                color: var(--fg-muted);
            }

            .toast .icon svg {
                width: 100%;
                height: 100%;
            }

            .toast .message {
                font-size: var(--font-size-small);
                color: var(--fg);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            /* \u2500\u2500 Modals \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
            .help-modal,
            .confirm-modal,
            .prompt-modal {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: var(--bg);
                border: var(--border-width) solid var(--border-active);
                border-radius: var(--radius);
                display: none;
                z-index: 10;
            }

            .help-modal.show {
                display: flex;
                flex-direction: column;
                animation: modal-in var(--dur-fast) var(--ease);
            }

            .confirm-modal.show,
            .prompt-modal.show {
                display: block;
                animation: modal-in var(--dur-fast) var(--ease);
            }

            @keyframes modal-in {
                from { opacity: 0; }
                to   { opacity: 1; }
            }

            .help-modal {
                padding: var(--pad-l);
                width: min(600px, calc(100vw - 32px));
                height: min(560px, calc(100vh - 48px));
                overflow: hidden;
            }

            .help-body {
                position: relative;
                flex: 1 1 auto;
                min-height: 0;
                overflow-y: auto;
                overflow-x: hidden;
                scrollbar-gutter: stable;
                padding-right: 2px;
            }

            .help-modal .search-wrapper {
                margin: 0 0 var(--pad-m);
                flex-shrink: 0;
            }

            .help-modal .search-wrapper input,
            .help-modal .search-wrapper pre.caret-block {
                padding-left: 36px;
            }

            .help-title {
                font-size: var(--font-size-small);
                font-weight: 600;
                color: var(--fg-muted);
                text-transform: uppercase;
                letter-spacing: 1.2px;
                margin-bottom: var(--pad-m);
                text-align: center;
                flex-shrink: 0;
            }

            .help-section {
                margin-bottom: var(--pad-m);
            }

            .help-section:last-child {
                margin-bottom: 0;
            }

            .help-section-title {
                font-size: 10px;
                font-weight: 600;
                color: var(--fg-dim);
                margin-bottom: var(--pad-xs);
                padding-left: var(--pad-s);
                text-transform: uppercase;
                letter-spacing: 1px;
            }

            .help-item {
                display: flex;
                align-items: center;
                gap: var(--gap-m);
                padding: 4px var(--pad-s);
                border: var(--border-width) solid transparent;
                border-radius: var(--radius);
                transition: background-color var(--dur-fast) var(--ease),
                            border-color var(--dur-fast) var(--ease);
            }

            .help-item + .help-item {
                margin-top: 2px;
            }

            .help-item:hover {
                background: var(--bg-alt);
            }

            .help-item.selected {
                background: var(--bg-alt);
                border-color: var(--border-selected);
            }

            .help-item.selected kbd {
                border-color: var(--border-active);
            }

            .help-item.selected span {
                color: var(--fg);
            }

            .help-item kbd {
                background: transparent;
                border: var(--border-width) solid var(--border);
                padding: 2px 6px;
                border-radius: var(--radius-sm);
                font-size: var(--font-size-small);
                font-family: var(--font);
                color: var(--fg-bright);
                min-width: 30px;
                text-align: center;
                flex-shrink: 0;
            }

            .help-item span {
                font-size: 12px;
                color: var(--fg-muted);
            }

            .help-empty {
                min-height: 180px;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 24px var(--pad-m);
                text-align: center;
                font-size: var(--font-size-small);
                color: var(--fg-dim);
            }

            .help-footer {
                padding-top: var(--pad-s);
                margin-top: var(--pad-s);
                border-top: var(--border-width) solid var(--border);
                font-size: var(--font-size-small);
                color: var(--fg-dim);
                text-align: center;
                flex-shrink: 0;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            [hidden] {
                display: none !important;
            }

            .confirm-modal,
            .prompt-modal {
                padding: var(--pad-l);
                width: min(400px, calc(100vw - 48px));
            }

            .confirm-message,
            .prompt-message {
                font-size: var(--font-size);
                color: var(--fg);
                text-align: center;
                margin-bottom: var(--pad-l);
            }

            .confirm-actions,
            .prompt-actions {
                text-align: center;
            }

            .confirm-hint,
            .prompt-hint {
                font-size: var(--font-size-small);
                color: var(--fg-dim);
            }

            .prompt-input {
                width: 100%;
                margin-bottom: var(--pad-m);
                border-radius: var(--radius);
                border: var(--border-width) solid var(--border-active) !important;
                padding: 10px 12px;
            }

            .prompt-modal pre.caret-block {
                padding: 11px 13px;
            }

            .prompt-input:focus {
                border-color: var(--border-selected) !important;
            }

            .prompt-modal .search-wrapper {
                margin: 0;
                border: none;
                border-radius: 0;
            }
        `}var g,nt=m(()=>{"use strict";g={bg:"#000000",bgAlt:"#1e1e1e",fg:"#bebebe",fgMuted:"#8a8a8d",fgDim:"#555555",fgBright:"#eaeaea",border:"#2a2a2a",borderActive:"#3a3a3a",borderSelected:"#4a4a4a",warning:"#c63d3d",critical:"#D35F5F",bgCritical:"#631e1e",overlay:"rgba(0, 0, 0, 0.6)"}});var Me={};C(Me,{showToast:()=>b});function b(e,t){let s=p();if(!s)return;let o=s.querySelector(".toast");if(!o)return;let r=o.querySelector(".icon"),n=o.querySelector(".message");!r||!n||(t==="success"?(r.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',o.style.borderColor=g.borderSelected,r.style.color=g.fgBright):t==="info"?(r.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',o.style.borderColor=g.borderActive,r.style.color=g.fgMuted):(r.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',o.style.borderColor=g.critical,r.style.color=g.critical),n.textContent=e,o.classList.add("show"),Le&&clearTimeout(Le),Le=setTimeout(()=>{o.classList.remove("show"),Le=null},2500))}var Le,Z=m(()=>{"use strict";M();nt();Le=null});function Q(e,t,s){let o=p();if(!o)return;let r=o.querySelector(".confirm-modal");if(!r)return;let n=r.querySelector(".confirm-message");n&&(n.textContent=e),me=t,r.classList.add("show")}function Jt(){let e=p();if(!e)return;let t=e.querySelector(".confirm-modal");t&&t.classList.remove("show"),me&&(me(),me=null)}function Zt(){let e=p();if(!e)return;let t=e.querySelector(".confirm-modal");t&&t.classList.remove("show"),me=null}function Ce(){let e=p();return e?e.querySelector(".confirm-modal")?.classList.contains("show")??!1:!1}var me,fe=m(()=>{"use strict";M();me=null});var lt={};C(lt,{cancelPrompt:()=>ke,executePrompt:()=>at,hidePrompt:()=>Zs,isPromptVisible:()=>be,resetPromptState:()=>Qs,showPrompt:()=>ve});function Qt(e){let t=e.closest(".search-wrapper")?.querySelector("pre.caret-block");if(!t)return;let s=e.selectionStart??e.value.length,o=e.value.slice(0,s),r=e.value[s]??"\xA0",n=e.value.slice(s+1),a=document.createElement("span");a.textContent=r,t.replaceChildren(document.createTextNode(o),a,document.createTextNode(n))}function Js(e){e.classList.add("insert-mode"),Qt(e);let t=()=>Qt(e);e.addEventListener("input",t),e.addEventListener("keyup",t),e.addEventListener("mouseup",t),e.addEventListener("click",t),it=()=>{e.removeEventListener("input",t),e.removeEventListener("keyup",t),e.removeEventListener("mouseup",t),e.removeEventListener("click",t),e.classList.remove("insert-mode")}}function es(){it?.(),it=null}function ve(e,t,s,o){let r=p();if(!r)return;let n=r.querySelector(".prompt-modal");if(!n)return;let a=n.querySelector(".prompt-message"),i=n.querySelector(".prompt-input");a&&(a.textContent=e),i&&(i.value=t,Js(i)),ee=s,n.classList.add("show")}function at(){let e=p();if(!e)return;let t=e.querySelector(".prompt-modal"),o=t?.querySelector(".prompt-input")?.value??"";if(t&&t.classList.remove("show"),es(),ee){let r=ee;ee=null,r(o)}}function ke(){let e=p();if(!e)return;let t=e.querySelector(".prompt-modal");t&&t.classList.remove("show"),es(),ee=null}function Zs(){ke()}function be(){let e=p();return e?e.querySelector(".prompt-modal")?.classList.contains("show")??!1:!1}function Qs(){ee=null}var ee,it,j=m(()=>{"use strict";M();ee=null,it=null});var Se={};C(Se,{filterSessions:()=>eo,searchAllTabs:()=>dt,sortSessions:()=>Ne});function Ne(e,t){let s=[...e];return t==="recent"?s.sort((o,r)=>r.lastUsed-o.lastUsed):s.sort((o,r)=>o.name.localeCompare(r.name)),s}function eo(e,t){if(t==="")return[...e];let s=t.toLowerCase();return e.filter(o=>o.name.toLowerCase().includes(s))}function dt(e,t){if(e==="")return[];let s=e.toLowerCase(),o=[];for(let r of t)for(let n of r.tabs)(n.title.toLowerCase().includes(s)||n.url.toLowerCase().includes(s))&&o.push({...n,sessionId:r.id,sessionName:r.name});return o}var Y=m(()=>{"use strict"});function ss(e){try{let t=new URL(e);if(t.protocol!=="http:"&&t.protocol!=="https:"||typeof chrome>"u"||typeof chrome.runtime?.getURL!="function")return"";let s=new URL(chrome.runtime.getURL("/_favicon/"));return s.searchParams.set("pageUrl",t.href),s.searchParams.set("size","32"),s.toString()}catch{return""}}function os(e){try{let t=new URL(e);return t.protocol!=="http:"&&t.protocol!=="https:"?"":`${t.origin}/favicon.ico`}catch{return""}}function ts(e){try{return decodeURIComponent(e)}catch{return e}}function ge(e){try{let t=new URL(e);if(t.protocol==="file:"){let r=t.pathname.split("/").filter(Boolean).pop();return r!==void 0?ts(r):e}let s=t.hostname.replace(/^www\./,""),o=ts(t.pathname).replace(/\/+$/,"");return o===""?s:`${s}${o}`}catch{return e}}var ct=m(()=>{"use strict"});function te(e,t,s){let o=rs.get(e);(!o||o.view!==t)&&(e.textContent="",o={view:t,nodes:new Map},rs.set(e,o));let r=new Map,n=e.firstElementChild;for(let a of s){let i=o.nodes.get(a.key);i||(i=a.create()),a.update(i),r.set(a.key,i),n===i?n=n.nextElementSibling:e.insertBefore(i,n)}for(;n;){let a=n.nextElementSibling;n.remove(),n=a}o.nodes=r}function h(e,t,s){let o=document.createElement(e);return t&&(o.className=t),s!==void 0&&(o.textContent=s),o}function O(e,t){e&&e.textContent!==t&&(e.textContent=t)}function ns(e){try{return new URL(e).hostname}catch{return e}}function pt(e){let t=document.createElement("img");return t.className=e,t.alt="",t.draggable=!1,t}function to(e,t){let s=[e??""];return t!==void 0&&s.push(ss(t),os(t)),[...new Set(s.filter(o=>o!==""))]}function ut(e,t,s){let o=to(t,s),r=o[0];if(r===void 0){e.removeAttribute("src");return}if(e.dataset.failed===r)return;let n=e.getAttribute("src");if(n!==null&&o.includes(n))return;let a=0;e.onerror=()=>{a+=1;let i=o[a];if(i!==void 0){e.src=i;return}e.dataset.failed=r,e.removeAttribute("src")},e.src=r}function so(e,t){let s=t.slice(0,3),o=Array.from(e.querySelectorAll("img"));s.forEach((a,i)=>{let l=o[i];if(!l){l=pt("");let c=e.querySelector(".more-tabs");e.insertBefore(l,c)}ut(l,a.favIconUrl,a.url)});for(let a=s.length;a<o.length;a++)o[a]?.remove();let r=t.length>3?`+${t.length-3}`:"",n=e.querySelector(".more-tabs");r?(n||(n=h("span","more-tabs"),e.appendChild(n)),O(n,r)):n?.remove()}function mt(e){let t=e.querySelector("li.active");if(!t)return;let s=4,o=t.offsetTop,r=o+t.offsetHeight,n=e.scrollTop,a=n+e.clientHeight,i=Math.max(0,e.scrollHeight-e.clientHeight);o<n+s?e.scrollTop=Math.max(0,Math.min(o-s,i)):r>a-s&&(e.scrollTop=Math.min(r-e.clientHeight+s,i))}function is(e,t,s,o,r,n){if(t.length===0){te(e,"sessions",[{key:"@empty",create:()=>h("li","empty-message","No sessions saved. Press Alt+N to create one."),update:()=>{}}]);return}let a=t.map((i,l)=>({key:`s:${i.id}`,create:()=>{let c=h("li"),d=h("div","session-info");d.appendChild(h("div","session-name"));let y=h("div","session-meta");return y.appendChild(h("span","session-meta-count")),y.appendChild(h("span","session-badge")),d.appendChild(y),c.appendChild(d),c.appendChild(h("div","tab-preview")),c},update:c=>{c.className=l===s?"active":"",c.onclick=()=>n(l),O(c.querySelector(".session-name"),i.name),O(c.querySelector(".session-meta-count"),`${i.tabs.length} tab${i.tabs.length===1?"":"s"}`);let d=c.querySelector(".session-badge");d&&(o&&o===i.id?(d.className="session-badge active",O(d,"ACTIVE")):r.includes(i.id)?(d.className="session-badge open",O(d,"OPEN")):(d.className="session-badge",O(d,"")));let y=c.querySelector(".tab-preview");y&&so(y,i.tabs)}}));te(e,"sessions",a),mt(e)}function as(e,t,s,o,r){if(t.length===0){te(e,`tabs:${o}`,[{key:"@empty",create:()=>h("li","empty-message","No tabs in this session"),update:()=>{}}]);return}let n=t.map((a,i)=>({key:`t:${i}:${a.url}`,create:()=>{let l=h("li");l.appendChild(pt("favicon"));let c=h("div","tab-info");return c.appendChild(h("div","tab-title")),c.appendChild(h("div","tab-url")),l.appendChild(c),l},update:l=>{l.className=i===s?"active":"",l.onclick=()=>r(i);let c=l.querySelector(".favicon");c&&ut(c,a.favIconUrl,a.url);let d=a.title.trim();O(l.querySelector(".tab-title"),d!==""?a.title:ge(a.url)),O(l.querySelector(".tab-url"),ns(a.url))}}));te(e,`tabs:${o}`,n),mt(e)}function ls(e,t,s,o){if(t.length===0){te(e,"search",[{key:"@empty",create:()=>h("li","empty-message","No tabs found"),update:()=>{}}]);return}let r=t.map((n,a)=>({key:`r:${a}:${n.sessionId}:${n.url}`,create:()=>{let i=h("li");i.appendChild(pt("favicon"));let l=h("div","tab-info");return l.appendChild(h("div","tab-title")),l.appendChild(h("div","tab-url")),i.appendChild(l),i.appendChild(h("span","session-tag")),i},update:i=>{i.className=a===s?"active":"",i.onclick=()=>o(a);let l=i.querySelector(".favicon");l&&ut(l,n.favIconUrl,n.url);let c=n.title.trim();O(i.querySelector(".tab-title"),c!==""?n.title:ge(n.url)),O(i.querySelector(".tab-url"),ns(n.url)),O(i.querySelector(".session-tag"),n.sessionName??"")}}));te(e,"search",r),mt(e)}var rs,ds=m(()=>{"use strict";ct();rs=new WeakMap});function H(e){let t=p();if(!t)return;let s=t.querySelector(".mode-indicator");s&&(s.textContent=e.toUpperCase(),s.classList.toggle("insert",e==="insert"))}function cs(e){let t=p();if(!t)return;let s=t.querySelector(".view-indicator");s&&(s.textContent=e.toUpperCase())}function ps(e){let t=p();if(!t)return;let s=t.querySelector(".sort-indicator");s&&(s.textContent=e==="recent"?"Sorted by: Recent":"Sorted by: A-Z")}function us(e){let t=p();if(!t)return;let s=t.querySelector(".footer-hints");s&&(s.textContent=oo[e])}function Ae(e){let t=p();if(!t)return;let s=t.querySelector(".header-title");s&&(s.textContent=e)}function ms(e){let t=p();if(!t)return;let s=t.querySelector(".active-session-badge");s&&(e?(s.textContent=`Active: ${e}`,s.style.display="inline-block"):s.style.display="none")}var oo,se=m(()=>{"use strict";M();oo={sessions:"j/k move \xB7 Enter open \xB7 l tabs \xB7 s sort \xB7 q quit \xB7 ? help",tabs:"j/k move \xB7 Enter open \xB7 h back \xB7 q quit \xB7 ? help",search:"j/k move \xB7 Enter open \xB7 h back \xB7 q quit \xB7 ? help"}});var he={};C(he,{render:()=>w});function w(){let e=p();if(!e)return;let t=e.querySelector("ul");if(!t)return;let s=T(),o=f(),r=J(),n=r?.id??null,a=Je();if(s==="sessions"){let i=S();is(t,i,o,n,a,l=>{v(l),w()}),Ae("Sessions")}else if(s==="tabs"){let i=B(),l=$()??i?.tabs??[];as(t,l,o,"tabs",c=>{v(c),w()}),Ae(i?.name??"Tabs")}else if(s==="search"){let i=A();ls(t,i,o,l=>{v(l),w()}),Ae("Search All Tabs")}cs(s),us(s),ms(r?.name??null),ps(D())}var z=m(()=>{"use strict";E();M();ds();se()});var bt={};C(bt,{createHiddenInput:()=>ro,focusHiddenInput:()=>ft,removeHiddenInput:()=>vt});function ro(){R||(R=document.createElement("input"),R.type="text",R.setAttribute("aria-hidden","true"),R.tabIndex=-1,R.style.cssText="position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none",document.body.appendChild(R),R.focus())}function ft(){R?.focus()}function vt(){R?.remove(),R=null}var R,we=m(()=>{"use strict";R=null});function xe(){let e=T(),t=f();if(e==="tabs"){let s=$();return s!==null?s[t]:B()?.tabs[t]}else if(e==="search")return A()[t]}function fs(){let e=T();if(e==="tabs")return B()??void 0;if(e==="search"){let t=A()[f()];return t?N().find(s=>s.id===t.sessionId):void 0}}async function vs(e){let t=e??xe();if(!t)return;let s=k();s!==null&&(await u({type:"OPEN_TAB",url:t.url,windowId:s}),I())}async function bs(e){let t=e??xe();t&&(await u({type:"OPEN_TAB_NEW_WINDOW",url:t.url}),I())}async function Ss(e,t){let s=e??xe(),o=t??fs();if(!s||!o)return;let r=T(),n=s.title.trim();Q(`Remove "${n!==""?s.title:ge(s.url)}" from session?`,async()=>{if(await u({type:"REMOVE_TAB_FROM_SESSION",sessionId:o.id,tabUrl:s.url}),b("Tab removed","success"),r==="search"){let a=await u({type:"GET_SESSIONS"}),{sortSessions:i}=await Promise.resolve().then(()=>(Y(),Se)),l=i(a,D());U(l),q(l);let c=A().filter(d=>!(d.url===s.url&&d.sessionId===o.id));if(K(c),c.length===0){let{exitSearchView:d}=await Promise.resolve().then(()=>(V(),ye));d()}else f()>=c.length&&v(Math.max(0,c.length-1)),w()}else{let a=await u({type:"GET_SESSIONS"}),{sortSessions:i}=await Promise.resolve().then(()=>(Y(),Se)),l=i(a,D());U(l),q(l);let c=l.find(d=>d.id===o.id)??null;if(W(c),!c||c.tabs.length===0){let{exitTabsView:d}=await Promise.resolve().then(()=>(V(),ye));d()}else f()>=c.tabs.length&&v(Math.max(0,c.tabs.length-1)),w()}})}async function gs(){let e=T(),t=xe(),s=fs();if(!t||!s)return;let o=t,r=s,a=N().filter(l=>l.id!==r.id);if(a.length===0){let l=function(c,d){ve(c,d,async y=>{if(!y||!y.trim()){b("Session name cannot be empty","error");return}let x=y.trim();if(N().some(Ge=>Ge.name.toLowerCase()===x.toLowerCase())){l(`"${x}" is already in use. Choose a different name:`,x);return}let ie=k();(await u({type:"CREATE_SESSION",name:x,tabs:[o],...ie!==null?{windowId:ie}:{}})).success?(await u({type:"REMOVE_TAB_FROM_SESSION",sessionId:r.id,tabUrl:o.url}),b(`Moved to new session "${x}"`,"success")):b("Failed to create session","error"),I()})};var i=l;l("No other sessions. Enter name for new session:","");return}pe({tab:o,fromSessionId:r.id}),P("sessions"),q(a),v(0),w()}async function Oe(){let e=T();if(e==="sessions"){let t=Xe();if(t!==null){let n=S()[f()];if(!n)return;let a=k()??0,i=await u({type:"MOVE_TAB_TO_SESSION",tab:t.tab,fromSessionId:t.fromSessionId,toSessionId:n.id,windowId:a});b(i.success?`Moved to "${n.name}"`:i.error??"Failed to move tab",i.success?"success":"error"),I();return}let s=le();if(s==="addAllTabs"||s==="addCurrentTab"){let n=S()[f()];if(!n)return;let a=k();if(s==="addAllTabs"&&a!==null){let i=await u({type:"GET_ALL_WINDOW_TABS",windowId:a,excludeGrouped:!0}),l=await u({type:"ADD_TABS_TO_SESSION",sessionId:n.id,tabs:i});b(l.success?`Added ${l.addedCount??0} tab(s) to "${n.name}"`:l.error??"Failed to add tabs",l.success?"success":"error")}else if(s==="addCurrentTab"){let i=await u({type:"GET_CURRENT_TAB"});if(i){let l=await u({type:"ADD_TAB_TO_SESSION",sessionId:n.id,tab:i});b(l.success?`Added tab to "${n.name}"`:l.error??"Failed",l.success?"success":"error")}}I();return}let{openSession:o}=await Promise.resolve().then(()=>(Te(),He));await o()}else if(e==="tabs"){let t=xe(),s=B();if(!t||!s)return;let o=k();if(o===null)return;await u({type:"OPEN_SEARCH_RESULT_TAB",url:t.url,sessionId:s.id,windowId:o}),I()}else if(e==="search"){let s=A()[f()];if(!s)return;let o=k();if(o===null)return;await u({type:"OPEN_SEARCH_RESULT_TAB",url:s.url,sessionId:s.sessionId,windowId:o}),I()}}async function hs(){let t=A()[f()];if(!t)return;let o=N().find(n=>n.id===t.sessionId);if(!o)return;let r=o.tabs.map(n=>n.url);await u({type:"OPEN_TABS_NEW_WINDOW",urls:r,sessionId:o.id}),I()}var St=m(()=>{"use strict";G();E();Z();fe();j();ct();z();V()});function ys(e){return Array.from(e.querySelectorAll(".help-item")).filter(t=>!t.hidden)}function no(e,t){let s=e.querySelector(".help-body");if(!s)return;let o=4,r=t.offsetTop,n=r+t.offsetHeight,a=s.scrollTop,i=a+s.clientHeight,l=Math.max(0,s.scrollHeight-s.clientHeight);r<a+o?s.scrollTop=Math.max(0,Math.min(r-o,l)):n>i-o&&(s.scrollTop=Math.min(n-s.clientHeight+o,l))}function xs(){let e=p();if(!e)return;let t=ys(e);if(t.length===0){F=0;return}F=Math.max(0,Math.min(t.length-1,F)),t.forEach((o,r)=>o.classList.toggle("selected",r===F));let s=t[F];s&&no(e,s)}function gt(){let e=p();if(!e)return;let s=(e.querySelector(".help-search")?.value??"").trim().toLowerCase();e.querySelectorAll(".help-item").forEach(n=>{let a=(n.textContent??"").toLowerCase();n.hidden=s!==""&&!a.includes(s)}),e.querySelectorAll(".help-section").forEach(n=>{let a=Array.from(n.querySelectorAll(".help-item")).some(i=>!i.hidden);n.hidden=!a});let o=Array.from(e.querySelectorAll(".help-item")).some(n=>!n.hidden),r=e.querySelector(".help-empty");r&&(r.hidden=o),F=0,xs()}function Ts(){let e=p();if(!e)return;let t=e.querySelector(".help-search"),s=e.querySelector(".help-modal pre.caret-block");if(!t||!s)return;let o=document.createElement("span");o.textContent="\xA0",s.replaceChildren(document.createTextNode(t.value),o)}function io(){let e=p();if(!e)return;let t=e.querySelector(".help-search");t&&(t.classList.add("insert-mode"),_("insert"),H("insert"),Ts())}function ws(){p()?.querySelector(".help-search")?.classList.remove("insert-mode"),_("normal"),H("normal")}function Es(e){let t=e.toLowerCase();if(t==="escape"||e==="?"){_s();return}switch(t){case"i":io();break;case"j":case"arrowdown":Re(1);break;case"k":case"arrowup":Re(-1);break}}function Is(e){if(e==="Escape"){ws();return}if(e==="Enter"){ws();return}if(e==="ArrowDown"){Re(1);return}if(e==="ArrowUp"){Re(-1);return}let s=p()?.querySelector(".help-search");if(s){if(e==="Backspace")s.value=s.value.slice(0,-1);else if(e==="Delete")s.value="";else if(e.length===1)s.value+=e;else return;Ts(),gt()}}function Re(e){let t=p();if(!t)return;let s=ys(t);s.length!==0&&(F=Math.max(0,Math.min(s.length-1,F+e)),xs())}function ao(){Ee=!0,F=0;let e=p();if(!e)return;let t=e.querySelector(".help-modal");if(!t)return;let s=e.querySelector(".help-search");s&&(s.value="",s.classList.remove("insert-mode")),gt(),t.classList.add("show")}function _s(){Ee=!1;let e=p();if(e){e.querySelector(".help-modal")?.classList.remove("show");let t=e.querySelector(".help-search");t&&(t.value="",t.classList.remove("insert-mode")),gt()}_("normal"),H("normal")}function Ls(){Ee?_s():ao()}function Be(){return Ee}function Ms(){Ee=!1,F=0}var Ee,F,Fe=m(()=>{"use strict";M();E();se();Ee=!1,F=0});function De(){let t=p()?.querySelector(".search-input");t&&t.classList.add("insert-mode"),Cs("")}function ht(){let t=p()?.querySelector(".search-input");t&&t.classList.remove("insert-mode")}function Cs(e){let s=p()?.querySelector(".palette pre.caret-block");if(!s)return;let o=document.createTextNode(e),r=document.createElement("span");r.textContent=(e.length>0,"\xA0"),s.replaceChildren(o,r)}function ks(e){if(Be()){Is(e);return}if(e==="Escape"){_("normal"),H("normal"),ht(),ft();return}if(e==="Enter"){Oe();return}if(e==="ArrowDown"){X(1);return}if(e==="ArrowUp"){X(-1);return}let s=p()?.querySelector(".search-input");if(s){if(e==="Backspace")s.value=s.value.slice(0,-1);else if(e==="Delete")s.value="";else if(e.length===1)s.value+=e;else return;Cs(s.value),s.dispatchEvent(new Event("input",{bubbles:!0}))}}var Pe=m(()=>{"use strict";E();se();M();we();V();St();Fe()});var ye={};C(ye,{destroy:()=>I,enterSearchView:()=>yt,enterTabsView:()=>wt,exitSearchView:()=>We,exitTabsView:()=>qe,move:()=>X});function Ve(){let t=p()?.querySelector(".search-input");t&&(t.value="")}function wt(e){let t=S(),s=e??t[f()];s&&(W(s),P("tabs"),de(null),v(0),Ve(),w())}function qe(){let e=B()?.id;if(P("sessions"),W(null),de(null),v(0),Ve(),e){let s=S().findIndex(o=>o.id===e);s>=0&&v(s)}w()}function yt(){P("search"),v(0),_("insert"),Ve(),De(),H("insert");let e=dt("",N());K(e),w()}function We(){P("sessions"),K([]),W(null),v(0),_("normal"),ht(),H("normal"),Ve(),w()}function X(e){let t=T(),s;if(t==="sessions")s=S().length;else if(t==="tabs"){let n=$();s=n!==null?n.length:B()?.tabs.length??0}else s=A().length;if(s===0)return;let o=f(),r=Math.max(0,Math.min(s-1,o+e));v(r),w()}function I(){rt(),vt(),Ms(),Ze(!1),v(0),_("normal"),P("sessions"),W(null),de(null),tt(null),pe(null),et(""),K([])}var V=m(()=>{"use strict";E();Y();M();z();we();Pe();se();Fe()});var He={};C(He,{confirmDeleteSession:()=>Et,deactivateSessionAndCloseTabs:()=>Tt,deleteSessionAndCloseTabs:()=>It,openSession:()=>lo,openSessionInCurrentWindow:()=>Ns,openSessionInNewWindow:()=>xt,reloadSessions:()=>oe,renameSession:()=>_t,saveNewSession:()=>co,toggleSort:()=>Lt});async function lo(){return Ns()}async function Ns(e){let t=S(),s=e??t[f()];if(!s)return;let o=k();if(o===null)return;let r=s.tabs.map(n=>n.url);await u({type:"OPEN_TABS",urls:r,windowId:o,sessionId:s.id}),b(`Opened "${s.name}"`,"success"),I()}async function xt(e){let t=S(),s=e??t[f()];if(!s)return;let o=s.tabs.map(n=>n.url),r=await u({type:"OPEN_TABS_NEW_WINDOW",urls:o,sessionId:s.id});r.success&&r.windowId!==void 0&&(s.lastUsed=Date.now(),await u({type:"SAVE_SESSION",session:s}),b(`Opened "${s.name}" in new window`,"success")),I()}async function Tt(){let e=J();if(!e){b("No active session to deactivate","error");return}Q(`Deactivate "${e.name}" and close all session tabs?`,async()=>{let t=k(),s={type:"DEACTIVATE_SESSION_AND_CLOSE_TABS"};t!==null&&(s.windowId=t);let o=await u(s);o.success?(b(`Deactivated "${o.sessionName}" and closed ${o.closedCount} tab(s)`,"success"),ce(null),await oe()):b(o.error??"Failed to deactivate session","error")})}async function Et(e){let t=S(),s=e??t[f()];s&&Q(`Delete session "${s.name}"?`,async()=>{await u({type:"DELETE_SESSION",sessionId:s.id}),b(`Deleted "${s.name}"`,"success"),J()?.id===s.id&&ce(null),await oe();let o=S();f()>=o.length&&v(Math.max(0,o.length-1)),w()})}async function It(e){let t=S(),s=e??t[f()];s&&Q(`Delete "${s.name}" and close all its tabs?`,async()=>{let o=await u({type:"DELETE_SESSION_AND_CLOSE_TABS",sessionId:s.id});o.success?b(`Deleted "${o.sessionName??s.name}" and closed ${o.closedCount??0} tab(s)`,"success"):b(o.error??"Failed","error"),await oe();let r=S();f()>=r.length&&v(Math.max(0,r.length-1)),w()})}async function _t(e){let t=S(),s=e??t[f()];if(!s)return;let o=s;function r(n,a){ve(n,a,async i=>{if(!i||!i.trim()){b("Name cannot be empty","error");return}let l=i.trim();if(N().some(d=>d.id!==o.id&&d.name.toLowerCase()===l.toLowerCase())){r(`"${l}" is already in use. Choose a different name:`,l);return}o.name=l,await u({type:"SAVE_SESSION",session:o}),b(`Renamed to "${l}"`,"success"),await oe(),w()})}r(`Rename "${o.name}" to:`,o.name)}async function co(e,t){let s=k(),o=[];if(t&&s!==null)o=await u({type:"GET_ALL_WINDOW_TABS",windowId:s,excludeGrouped:!0});else if(!t){let n=await u({type:"GET_CURRENT_TAB"});n&&(o=[n])}if((await u({type:"CREATE_SESSION",name:e.trim(),tabs:o,...s!==null?{windowId:s}:{}})).success){if(b(`Created session "${e.trim()}"`,"success"),await oe(),s!==null){let[n,a]=await Promise.all([u({type:"GET_ACTIVE_SESSION",windowId:s}),u({type:"GET_OPEN_SESSION_IDS"})]);ce(n),st(a)}w()}else b("Failed to create session","error")}async function oe(){let e=await u({type:"GET_SESSIONS"}),t=Ne(e,D());U(t),T()==="sessions"&&q(t)}async function Lt(){let t=D()==="recent"?"alpha":"recent";Qe(t);let s=Ne(N(),t);U(s),q(s),v(0),w()}var Te=m(()=>{"use strict";G();E();Z();fe();j();Y();z();V()});function Os(e,t){let s=e.pendingKey;if(s!==null&&t===s){let o=As[s];if(o!==void 0)return{next:{buffer:"",pendingKey:null},result:{kind:"command",name:o}}}return t in As?{next:{buffer:t,pendingKey:t},result:{kind:"none"}}:{next:{buffer:"",pendingKey:null},result:{kind:"none"}}}var As,Hs=m(()=>{"use strict";As={d:"dd",f:"ff"}});function ze(){Mt={buffer:"",pendingKey:null},re!==null&&(clearTimeout(re),re=null)}function po(e){re!==null&&clearTimeout(re),re=setTimeout(()=>{Rs(e),ze()},500)}function Rs(e){let t=T(),s=S();if(e==="O"){t==="sessions"?xt():t==="tabs"?bs():t==="search"&&hs();return}if(e==="D"){t==="sessions"&&Et();return}switch(e.toLowerCase()){case"j":case"arrowdown":X(1);break;case"k":case"arrowup":X(-1);break;case"enter":Oe();break;case"i":_("insert"),H("insert"),De();break;case"escape":t==="search"?We():t==="tabs"?qe():I();break;case"l":t==="sessions"&&wt();break;case"h":t==="tabs"?qe():t==="search"&&We();break;case"r":t==="sessions"&&_t();break;case"s":t==="sessions"&&Lt();break;case"o":e==="o"&&(t==="tabs"||t==="search")&&vs();break;case"d":e==="d"&&t==="sessions"&&Tt();break;case"m":(t==="tabs"||t==="search")&&gs();break;case"n":t==="sessions"&&le()==="addCurrentTab"&&Ct();break}}async function $e(e,t){if(Ce()){let r=e.toLowerCase();return r==="enter"?Jt():r==="escape"&&Zt(),!0}if(be()){let r=e.toLowerCase();return r==="escape"?ke():r==="enter"&&at(),!0}if(e.toLowerCase()==="q")return ze(),I(),!0;if(Be())return Es(e),!0;if(e==="?")return Ls(),!0;let{next:s,result:o}=Os(Mt,e);if(Mt=s,o.kind==="command"){switch(ze(),o.name){case"gg":v(0);break;case"dd":T()==="sessions"?It():(T()==="tabs"||T()==="search")&&Ss();break;case"ff":yt();break}return!0}return s.pendingKey!==null?(po(e),!0):(ze(),Rs(e),!0)}var Mt,re,Bs=m(()=>{"use strict";E();Te();St();V();Fe();fe();j();se();Pe();Fs();Hs();Mt={buffer:"",pendingKey:null},re=null});var Ps={};C(Ps,{registerKeyboardHandler:()=>fo,unregisterKeyboardHandler:()=>vo});function mo(e,t){let o=p()?.querySelector(t);if(o){if(e==="Backspace")o.value=o.value.slice(0,-1);else if(e==="Delete")o.value="";else if(e.length===1)o.value+=e;else return;o.dispatchEvent(new Event("input",{bubbles:!0}))}}function Ds(e){if(!je()||uo.has(e.key)||(e.ctrlKey||e.metaKey)&&!e.altKey)return;e.stopImmediatePropagation(),e.stopPropagation(),e.preventDefault();let t=Ye();if(be()){let s=e.key.toLowerCase();s==="escape"||s==="enter"?$e(e.key,e.shiftKey):mo(e.key,".prompt-input");return}if(Ce()){let s=e.key.toLowerCase();(s==="escape"||s==="enter")&&$e(e.key,e.shiftKey);return}if(t==="insert"){ks(e.key);return}$e(e.key,e.shiftKey)}function fo(){window.addEventListener("keydown",Ds,!0)}function vo(){window.removeEventListener("keydown",Ds,!0)}var uo,Vs=m(()=>{"use strict";E();M();Bs();Pe();j();fe();uo=new Set(["Shift","Control","Alt","Meta","CapsLock"])});var Ue={};C(Ue,{getTemplate:()=>bo});function bo(){return`
            <style>${Xt()}</style>
            <div class="overlay"></div>
            <div class="container">
                <div class="help-modal">
                    <div class="help-title">Keyboard Shortcuts</div>
                    <div class="search-wrapper help-search-wrapper">
                        <span class="search-icon" aria-hidden="true">\uF002</span>
                        <input class="help-search" placeholder="Filter shortcuts\u2026 (i to type)" />
                        <pre class="caret-block" aria-hidden="true"><span></span></pre>
                    </div>
                    <div class="help-body">
                        <div class="help-section">
                            <div class="help-section-title">Base Commands</div>
                            <div class="help-item"><kbd>Alt+W</kbd> <span>Open/Close the UI</span></div>
                            <div class="help-item"><kbd>Alt+N</kbd> <span>Add all open tabs to new session</span></div>
                            <div class="help-item"><kbd>Alt+T</kbd> <span>Add tab to session (then N if you want to create a new session)</span></div>
                            <div class="help-item"><kbd>Alt+Y</kbd> <span>Add tab to a saved session</span></div>
                        </div>
                        <div class="help-section">
                            <div class="help-section-title">Navigation</div>
                            <div class="help-item"><kbd>j</kbd> <span>Move down</span></div>
                            <div class="help-item"><kbd>k</kbd> <span>Move up</span></div>
                        </div>
                        <div class="help-section">
                            <div class="help-section-title">Sessions</div>
                            <div class="help-item"><kbd>Enter</kbd> <span>Open session</span></div>
                            <div class="help-item"><kbd>O</kbd> <span>Open in new window</span></div>
                            <div class="help-item"><kbd>l</kbd> <span>View session tabs</span></div>
                            <div class="help-item"><kbd>h</kbd> <span>Back to sessions</span></div>
                            <div class="help-item"><kbd>D</kbd> <span>Delete session and keep the Tabs open</span></div>
                            <div class="help-item"><kbd>dd</kbd> <span>Delete and Deactivate session &amp; close tabs</span></div>
                            <div class="help-item"><kbd>d</kbd> <span>Deactivate &amp; close tabs</span></div>
                            <div class="help-item"><kbd>r</kbd> <span>Rename session</span></div>
                            <div class="help-item"><kbd>s</kbd> <span>Toggle sort</span></div>
                        </div>
                        <div class="help-section">
                            <div class="help-section-title">Tabs</div>
                            <div class="help-item"><kbd>o</kbd> <span>Open tab</span></div>
                            <div class="help-item"><kbd>O</kbd> <span>Open in new window</span></div>
                            <div class="help-item"><kbd>dd</kbd> <span>Remove tab from session</span></div>
                            <div class="help-item"><kbd>m</kbd> <span>Move tab to session</span></div>
                            <div class="help-item"><kbd>ff</kbd> <span>Search all tabs</span></div>
                        </div>
                        <div class="help-section">
                            <div class="help-section-title">Mode</div>
                            <div class="help-item"><kbd>i</kbd> <span>Insert mode (search)</span></div>
                            <div class="help-item"><kbd>Esc</kbd> <span>Normal mode / Close</span></div>
                            <div class="help-item"><kbd>?</kbd> <span>Toggle help</span></div>
                            <div class="help-item"><kbd>q</kbd> <span>Close the UI</span></div>
                        </div>
                        <div class="help-empty" hidden>No shortcuts found</div>
                    </div>
                    <div class="help-footer">j/k move \xB7 i filter \xB7 q close \xB7 Esc back</div>
                </div>
                <div class="confirm-modal">
                    <div class="confirm-message"></div>
                    <div class="confirm-actions">
                        <span class="confirm-hint">Enter to confirm \u2022 Esc to cancel</span>
                    </div>
                </div>
                <div class="prompt-modal">
                    <div class="prompt-message"></div>
                    <div class="search-wrapper">
                        <input type="text" class="prompt-input" />
                        <pre class="caret-block" aria-hidden="true"><span></span></pre>
                    </div>
                    <div class="prompt-actions">
                        <span class="prompt-hint">Enter to confirm \u2022 Esc to cancel</span>
                    </div>
                </div>
                <div class="palette">
                    <div class="header">
                        <div class="header-left">
                            <span class="header-title">Sessions</span>
                            <span class="active-session-badge"></span>
                        </div>
                        <div class="header-right">
                            <span class="view-indicator">SESSIONS</span>
                            <span class="mode-indicator">NORMAL</span>
                        </div>
                    </div>
                    <div class="search-wrapper">
                        <span class="search-icon" aria-hidden="true">\uF002</span>
                        <input class="search-input" placeholder="Search\u2026 (? for help, i for insert mode)" />
                        <pre class="caret-block" aria-hidden="true"><span></span></pre>
                    </div>
                    <ul></ul>
                    <div class="toast">
                        <span class="icon"></span>
                        <span class="message"></span>
                    </div>
                    <div class="footer">
                        <span class="footer-hints">j/k move \xB7 Enter open \xB7 l tabs \xB7 s sort \xB7 q quit \xB7 ? help</span>
                        <span class="sort-indicator"></span>
                    </div>
                </div>
            </div>
        `}var Ke=m(()=>{"use strict";nt()});async function So(){let{sendMessage:e}=await Promise.resolve().then(()=>(G(),ue));await e({type:"CLEAN_EXIT"})}async function go(e){let{getVisible:t,setVisible:s,setSelectSessionFor:o}=await Promise.resolve().then(()=>(E(),L));if(t()){let{destroy:d}=await Promise.resolve().then(()=>(V(),ye));d();return}if(o(e),await Ws(),e==="addCurrentTab"){let{getSessions:d}=await Promise.resolve().then(()=>(E(),L));if(d().length===0){await Ct();return}}let{createShadowRoot:r}=await Promise.resolve().then(()=>(M(),_e)),{getTemplate:n}=await Promise.resolve().then(()=>(Ke(),Ue)),a=r();a.innerHTML=n();let i=a.querySelector(".search-input");i&&i.addEventListener("input",()=>{Promise.resolve().then(()=>(E(),L)).then(d=>{Promise.resolve().then(()=>(Y(),Se)).then(y=>{Promise.resolve().then(()=>(z(),he)).then(x=>{let ne=i.value,ie=d.getView();if(ie==="search"){let ae=y.searchAllTabs(ne,d.getSessions());d.setSearchResults(ae),d.setSelected(0)}else if(ie==="tabs"){let Ge=d.getFocusedSession()?.tabs??[];if(ne.trim()){let kt=ne.toLowerCase();d.setFilteredTabs(Ge.filter(Nt=>Nt.title.toLowerCase().includes(kt)||Nt.url.toLowerCase().includes(kt)))}else d.setFilteredTabs(null);d.setSelected(0)}else{let ae=y.filterSessions(d.getSessions(),ne);d.setFiltered(ae),d.setSelected(0)}x.render()})})})});let{render:l}=await Promise.resolve().then(()=>(z(),he));l();let{createHiddenInput:c}=await Promise.resolve().then(()=>(we(),bt));c(),s(!0)}async function ho(e){let{getVisible:t,setVisible:s}=await Promise.resolve().then(()=>(E(),L));if(!t()){await Ws();let{createShadowRoot:i}=await Promise.resolve().then(()=>(M(),_e)),{getTemplate:l}=await Promise.resolve().then(()=>(Ke(),Ue)),c=i();c.innerHTML=l();let{render:d}=await Promise.resolve().then(()=>(z(),he));d(),s(!0)}let{showPrompt:o}=await Promise.resolve().then(()=>(j(),lt)),{saveNewSession:r}=await Promise.resolve().then(()=>(Te(),He)),{getSessions:n}=await Promise.resolve().then(()=>(E(),L));function a(i,l){o(i,l,async c=>{if(!c||!c.trim()){let{showToast:x}=await Promise.resolve().then(()=>(Z(),Me));x("Session name cannot be empty","error");return}let d=c.trim();if(n().some(x=>x.name.toLowerCase()===d.toLowerCase())){a(`"${d}" is already in use. Choose a different name:`,d);return}await r(d,e)})}a("Enter session name:","")}async function Ct(){let{getVisible:e,setVisible:t}=await Promise.resolve().then(()=>(E(),L));if(!e()){let{createShadowRoot:i}=await Promise.resolve().then(()=>(M(),_e)),{getTemplate:l}=await Promise.resolve().then(()=>(Ke(),Ue)),c=i();c.innerHTML=l();let{render:d}=await Promise.resolve().then(()=>(z(),he));d();let{createHiddenInput:y}=await Promise.resolve().then(()=>(we(),bt));y(),t(!0)}let{showPrompt:s}=await Promise.resolve().then(()=>(j(),lt)),{saveNewSession:o}=await Promise.resolve().then(()=>(Te(),He)),{getSessions:r}=await Promise.resolve().then(()=>(E(),L)),{destroy:n}=await Promise.resolve().then(()=>(V(),ye));function a(i,l){s(i,l,async c=>{if(!c||!c.trim()){let{showToast:x}=await Promise.resolve().then(()=>(Z(),Me));x("Session name cannot be empty","error");return}let d=c.trim();if(r().some(x=>x.name.toLowerCase()===d.toLowerCase())){a(`"${d}" is already in use. Choose a different name:`,d);return}await o(d,!1),n()})}a("Enter session name:","")}async function Ws(){let{setSessions:e,setFiltered:t,setCurrentWindowId:s,setActiveSession:o,setOpenSessionIds:r,getSortBy:n}=await Promise.resolve().then(()=>(E(),L)),{sendMessage:a}=await Promise.resolve().then(()=>(G(),ue)),{sortSessions:i}=await Promise.resolve().then(()=>(Y(),Se));try{let l=await a({type:"GET_SESSIONS"}),c=await a({type:"GET_CURRENT_WINDOW_ID"}),[d,y]=await Promise.all([a({type:"GET_ACTIVE_SESSION",windowId:c}),a({type:"GET_OPEN_SESSION_IDS"})]),x=i(l,n());e(x),t(x),s(c),o(d),r(y)}catch(l){console.error("tab-sessionizer: failed to load data",l),e([]),t([])}}var qs,Fs=m(()=>{qs=window;typeof qs.__TAB_SESSIONIZER_LOADED__>"u"&&(qs.__TAB_SESSIONIZER_LOADED__=!0,Promise.resolve().then(()=>(Vs(),Ps)).then(e=>e.registerKeyboardHandler()),Promise.resolve().then(()=>(G(),ue)).then(e=>e.registerPushListener()),Promise.resolve().then(()=>(G(),ue)).then(e=>{e.onPush(t=>{t.type==="TOGGLE_UI"?go(t.selectSessionFor??null):t.type==="CLEAN_EXIT"?So():t.type==="PROMPT_NEW_SESSION"?ho(t.addAllTabs??!1):t.type==="SHOW_TOAST"&&Promise.resolve().then(()=>(Z(),Me)).then(s=>s.showToast(t.message,t.toastType))})}))});Fs();})();
