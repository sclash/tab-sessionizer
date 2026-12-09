"use strict";(()=>{var Vs=Object.defineProperty;var m=(e,t)=>()=>(e&&(t=e(e=0)),t);var k=(e,t)=>{for(var s in t)Vs(e,s,{get:t[s],enumerable:!0})};var L={};k(L,{getActiveSession:()=>J,getCommandBuffer:()=>qs,getCurrentWindowId:()=>C,getFiltered:()=>S,getFilteredTabs:()=>$,getFocusedSession:()=>B,getMode:()=>je,getMovingTab:()=>Ye,getOpenSessionIds:()=>Xe,getSearchResults:()=>A,getSelectSessionFor:()=>le,getSelected:()=>f,getSessions:()=>N,getSortBy:()=>F,getView:()=>T,getVisible:()=>Ge,setActiveSession:()=>ce,setCommandBuffer:()=>Qe,setCurrentWindowId:()=>Ws,setFiltered:()=>q,setFilteredTabs:()=>de,setFocusedSession:()=>W,setMode:()=>_,setMovingTab:()=>pe,setOpenSessionIds:()=>tt,setSearchResults:()=>K,setSelectSessionFor:()=>et,setSelected:()=>v,setSessions:()=>U,setSortBy:()=>Ze,setView:()=>P,setVisible:()=>Je});var Ct,Nt,At,Ot,Ht,Rt,Bt,Dt,Ft,Pt,Vt,qt,Wt,zt,$t,Ut,Ge,N,S,$,A,f,je,T,B,F,qs,C,J,le,Ye,Xe,Je,U,q,de,K,v,_,P,W,Ze,Qe,Ws,ce,et,pe,tt,E=m(()=>{"use strict";Ct=!1,Nt=[],At=[],Ot=null,Ht=[],Rt=0,Bt="normal",Dt="sessions",Ft=null,Pt="recent",Vt="",qt=null,Wt=null,zt=null,$t=null,Ut=[],Ge=()=>Ct,N=()=>Nt,S=()=>At,$=()=>Ot,A=()=>Ht,f=()=>Rt,je=()=>Bt,T=()=>Dt,B=()=>Ft,F=()=>Pt,qs=()=>Vt,C=()=>qt,J=()=>Wt,le=()=>zt,Ye=()=>$t,Xe=()=>Ut,Je=e=>{Ct=e},U=e=>{Nt=e},q=e=>{At=e},de=e=>{Ot=e},K=e=>{Ht=e},v=e=>{Rt=e},_=e=>{Bt=e},P=e=>{Dt=e},W=e=>{Ft=e},Ze=e=>{Pt=e},Qe=e=>{Vt=e},Ws=e=>{qt=e},ce=e=>{Wt=e},et=e=>{zt=e},pe=e=>{$t=e},tt=e=>{Ut=e}});var Ie={};k(Ie,{createShadowRoot:()=>zs,destroyShadowRoot:()=>ot,getOverlayEl:()=>$s,getShadowRoot:()=>p,setOverlayEl:()=>Us});function zs(){let e=document.createElement("div");return e.id="tab-sessionizer-host",document.body.appendChild(e),Ee=e.attachShadow({mode:"closed"}),Ee}function p(){return Ee}function $s(){return st}function Us(e){st=e}function ot(){let e=document.getElementById("tab-sessionizer-host");e&&e.remove(),Ee=null,st=null}var Ee,st,M=m(()=>{"use strict";Ee=null,st=null});function u(e){return new Promise((t,s)=>{chrome.runtime.sendMessage(e,o=>{let n=chrome.runtime.lastError;n!=null?s(new Error(n.message)):o===void 0?s(new Error(`No response from background for message type: ${e.type}`)):t(o)})})}var Kt=m(()=>{"use strict"});var ue={};k(ue,{onPush:()=>Ks,registerPushListener:()=>Gs,sendMessage:()=>u});function Ks(e){Gt.push(e)}function Gs(){chrome.runtime.onMessage.addListener(e=>{for(let t of Gt)t(e)})}var Gt,G=m(()=>{"use strict";Kt();Gt=[]});function jt(){return`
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
        `}var g,rt=m(()=>{"use strict";g={bg:"#000000",bgAlt:"#1e1e1e",fg:"#bebebe",fgMuted:"#8a8a8d",fgDim:"#555555",fgBright:"#eaeaea",border:"#2a2a2a",borderActive:"#3a3a3a",borderSelected:"#4a4a4a",warning:"#c63d3d",critical:"#D35F5F",bgCritical:"#631e1e",overlay:"rgba(0, 0, 0, 0.6)"}});var Le={};k(Le,{showToast:()=>b});function b(e,t){let s=p();if(!s)return;let o=s.querySelector(".toast");if(!o)return;let n=o.querySelector(".icon"),r=o.querySelector(".message");!n||!r||(t==="success"?(n.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',o.style.borderColor=g.borderSelected,n.style.color=g.fgBright):t==="info"?(n.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',o.style.borderColor=g.borderActive,n.style.color=g.fgMuted):(n.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',o.style.borderColor=g.critical,n.style.color=g.critical),r.textContent=e,o.classList.add("show"),_e&&clearTimeout(_e),_e=setTimeout(()=>{o.classList.remove("show"),_e=null},2500))}var _e,Z=m(()=>{"use strict";M();rt();_e=null});function Q(e,t,s){let o=p();if(!o)return;let n=o.querySelector(".confirm-modal");if(!n)return;let r=n.querySelector(".confirm-message");r&&(r.textContent=e),me=t,n.classList.add("show")}function Yt(){let e=p();if(!e)return;let t=e.querySelector(".confirm-modal");t&&t.classList.remove("show"),me&&(me(),me=null)}function Xt(){let e=p();if(!e)return;let t=e.querySelector(".confirm-modal");t&&t.classList.remove("show"),me=null}function Me(){let e=p();return e?e.querySelector(".confirm-modal")?.classList.contains("show")??!1:!1}var me,fe=m(()=>{"use strict";M();me=null});var at={};k(at,{cancelPrompt:()=>ke,executePrompt:()=>it,hidePrompt:()=>Ys,isPromptVisible:()=>be,resetPromptState:()=>Xs,showPrompt:()=>ve});function Jt(e){let t=e.closest(".search-wrapper")?.querySelector("pre.caret-block");if(!t)return;let s=e.selectionStart??e.value.length,o=e.value.slice(0,s),n=e.value[s]??"\xA0",r=e.value.slice(s+1),l=document.createElement("span");l.textContent=n,t.replaceChildren(document.createTextNode(o),l,document.createTextNode(r))}function js(e){e.classList.add("insert-mode"),Jt(e);let t=()=>Jt(e);e.addEventListener("input",t),e.addEventListener("keyup",t),e.addEventListener("mouseup",t),e.addEventListener("click",t),nt=()=>{e.removeEventListener("input",t),e.removeEventListener("keyup",t),e.removeEventListener("mouseup",t),e.removeEventListener("click",t),e.classList.remove("insert-mode")}}function Zt(){nt?.(),nt=null}function ve(e,t,s,o){let n=p();if(!n)return;let r=n.querySelector(".prompt-modal");if(!r)return;let l=r.querySelector(".prompt-message"),i=r.querySelector(".prompt-input");l&&(l.textContent=e),i&&(i.value=t,js(i)),ee=s,r.classList.add("show")}function it(){let e=p();if(!e)return;let t=e.querySelector(".prompt-modal"),o=t?.querySelector(".prompt-input")?.value??"";if(t&&t.classList.remove("show"),Zt(),ee){let n=ee;ee=null,n(o)}}function ke(){let e=p();if(!e)return;let t=e.querySelector(".prompt-modal");t&&t.classList.remove("show"),Zt(),ee=null}function Ys(){ke()}function be(){let e=p();return e?e.querySelector(".prompt-modal")?.classList.contains("show")??!1:!1}function Xs(){ee=null}var ee,nt,j=m(()=>{"use strict";M();ee=null,nt=null});var Se={};k(Se,{filterSessions:()=>Js,searchAllTabs:()=>lt,sortSessions:()=>Ce});function Ce(e,t){let s=[...e];return t==="recent"?s.sort((o,n)=>n.lastUsed-o.lastUsed):s.sort((o,n)=>o.name.localeCompare(n.name)),s}function Js(e,t){if(t==="")return[...e];let s=t.toLowerCase();return e.filter(o=>o.name.toLowerCase().includes(s))}function lt(e,t){if(e==="")return[];let s=e.toLowerCase(),o=[];for(let n of t)for(let r of n.tabs)(r.title.toLowerCase().includes(s)||r.url.toLowerCase().includes(s))&&o.push({...r,sessionId:n.id,sessionName:n.name});return o}var Y=m(()=>{"use strict"});function Qt(e){try{let t=new URL(e);return t.protocol!=="http:"&&t.protocol!=="https:"?"":`${t.origin}/favicon.ico`}catch{return""}}var es=m(()=>{"use strict"});function te(e,t,s){let o=ts.get(e);(!o||o.view!==t)&&(e.textContent="",o={view:t,nodes:new Map},ts.set(e,o));let n=new Map,r=e.firstElementChild;for(let l of s){let i=o.nodes.get(l.key);i||(i=l.create()),l.update(i),n.set(l.key,i),r===i?r=r.nextElementSibling:e.insertBefore(i,r)}for(;r;){let l=r.nextElementSibling;r.remove(),r=l}o.nodes=n}function h(e,t,s){let o=document.createElement(e);return t&&(o.className=t),s!==void 0&&(o.textContent=s),o}function O(e,t){e&&e.textContent!==t&&(e.textContent=t)}function ss(e){try{return new URL(e).hostname}catch{return e}}function dt(e){let t=document.createElement("img");return t.className=e,t.alt="",t.draggable=!1,t}function ct(e,t,s){let o=t||(s!==void 0?Qt(s):"");if(!o){e.removeAttribute("src");return}e.dataset.failed!==o&&e.getAttribute("src")!==o&&(e.onerror=()=>{e.dataset.failed=o,e.removeAttribute("src")},e.src=o)}function Zs(e,t){let s=t.slice(0,3),o=Array.from(e.querySelectorAll("img"));s.forEach((l,i)=>{let a=o[i];if(!a){a=dt("");let d=e.querySelector(".more-tabs");e.insertBefore(a,d)}ct(a,l.favIconUrl,l.url)});for(let l=s.length;l<o.length;l++)o[l]?.remove();let n=t.length>3?`+${t.length-3}`:"",r=e.querySelector(".more-tabs");n?(r||(r=h("span","more-tabs"),e.appendChild(r)),O(r,n)):r?.remove()}function pt(e){let t=e.querySelector("li.active");if(!t)return;let s=4,o=t.offsetTop,n=o+t.offsetHeight,r=e.scrollTop,l=r+e.clientHeight,i=Math.max(0,e.scrollHeight-e.clientHeight);o<r+s?e.scrollTop=Math.max(0,Math.min(o-s,i)):n>l-s&&(e.scrollTop=Math.min(n-e.clientHeight+s,i))}function os(e,t,s,o,n,r){if(t.length===0){te(e,"sessions",[{key:"@empty",create:()=>h("li","empty-message","No sessions saved. Press Alt+N to create one."),update:()=>{}}]);return}let l=t.map((i,a)=>({key:`s:${i.id}`,create:()=>{let d=h("li"),c=h("div","session-info");c.appendChild(h("div","session-name"));let y=h("div","session-meta");return y.appendChild(h("span","session-meta-count")),y.appendChild(h("span","session-badge")),c.appendChild(y),d.appendChild(c),d.appendChild(h("div","tab-preview")),d},update:d=>{d.className=a===s?"active":"",d.onclick=()=>r(a),O(d.querySelector(".session-name"),i.name),O(d.querySelector(".session-meta-count"),`${i.tabs.length} tab${i.tabs.length===1?"":"s"}`);let c=d.querySelector(".session-badge");c&&(o&&o===i.id?(c.className="session-badge active",O(c,"ACTIVE")):n.includes(i.id)?(c.className="session-badge open",O(c,"OPEN")):(c.className="session-badge",O(c,"")));let y=d.querySelector(".tab-preview");y&&Zs(y,i.tabs)}}));te(e,"sessions",l),pt(e)}function rs(e,t,s,o,n){if(t.length===0){te(e,`tabs:${o}`,[{key:"@empty",create:()=>h("li","empty-message","No tabs in this session"),update:()=>{}}]);return}let r=t.map((l,i)=>({key:`t:${i}:${l.url}`,create:()=>{let a=h("li");a.appendChild(dt("favicon"));let d=h("div","tab-info");return d.appendChild(h("div","tab-title")),d.appendChild(h("div","tab-url")),a.appendChild(d),a},update:a=>{a.className=i===s?"active":"",a.onclick=()=>n(i);let d=a.querySelector(".favicon");d&&ct(d,l.favIconUrl,l.url),O(a.querySelector(".tab-title"),l.title),O(a.querySelector(".tab-url"),ss(l.url))}}));te(e,`tabs:${o}`,r),pt(e)}function ns(e,t,s,o){if(t.length===0){te(e,"search",[{key:"@empty",create:()=>h("li","empty-message","No tabs found"),update:()=>{}}]);return}let n=t.map((r,l)=>({key:`r:${l}:${r.sessionId}:${r.url}`,create:()=>{let i=h("li");i.appendChild(dt("favicon"));let a=h("div","tab-info");return a.appendChild(h("div","tab-title")),a.appendChild(h("div","tab-url")),i.appendChild(a),i.appendChild(h("span","session-tag")),i},update:i=>{i.className=l===s?"active":"",i.onclick=()=>o(l);let a=i.querySelector(".favicon");a&&ct(a,r.favIconUrl,r.url),O(i.querySelector(".tab-title"),r.title),O(i.querySelector(".tab-url"),ss(r.url)),O(i.querySelector(".session-tag"),r.sessionName??"")}}));te(e,"search",n),pt(e)}var ts,is=m(()=>{"use strict";es();ts=new WeakMap});function H(e){let t=p();if(!t)return;let s=t.querySelector(".mode-indicator");s&&(s.textContent=e.toUpperCase(),s.classList.toggle("insert",e==="insert"))}function as(e){let t=p();if(!t)return;let s=t.querySelector(".view-indicator");s&&(s.textContent=e.toUpperCase())}function ls(e){let t=p();if(!t)return;let s=t.querySelector(".sort-indicator");s&&(s.textContent=e==="recent"?"Sorted by: Recent":"Sorted by: A-Z")}function ds(e){let t=p();if(!t)return;let s=t.querySelector(".footer-hints");s&&(s.textContent=Qs[e])}function Ne(e){let t=p();if(!t)return;let s=t.querySelector(".header-title");s&&(s.textContent=e)}function cs(e){let t=p();if(!t)return;let s=t.querySelector(".active-session-badge");s&&(e?(s.textContent=`Active: ${e}`,s.style.display="inline-block"):s.style.display="none")}var Qs,se=m(()=>{"use strict";M();Qs={sessions:"j/k move \xB7 Enter open \xB7 l tabs \xB7 s sort \xB7 q quit \xB7 ? help",tabs:"j/k move \xB7 Enter open \xB7 h back \xB7 q quit \xB7 ? help",search:"j/k move \xB7 Enter open \xB7 h back \xB7 q quit \xB7 ? help"}});var ge={};k(ge,{render:()=>w});function w(){let e=p();if(!e)return;let t=e.querySelector("ul");if(!t)return;let s=T(),o=f(),n=J(),r=n?.id??null,l=Xe();if(s==="sessions"){let i=S();os(t,i,o,r,l,a=>{v(a),w()}),Ne("Sessions")}else if(s==="tabs"){let i=B(),a=$()??i?.tabs??[];rs(t,a,o,"tabs",d=>{v(d),w()}),Ne(i?.name??"Tabs")}else if(s==="search"){let i=A();ns(t,i,o,a=>{v(a),w()}),Ne("Search All Tabs")}as(s),ds(s),cs(n?.name??null),ls(F())}var z=m(()=>{"use strict";E();M();is();se()});var ft={};k(ft,{createHiddenInput:()=>eo,focusHiddenInput:()=>ut,removeHiddenInput:()=>mt});function eo(){R||(R=document.createElement("input"),R.type="text",R.setAttribute("aria-hidden","true"),R.tabIndex=-1,R.style.cssText="position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none",document.body.appendChild(R),R.focus())}function ut(){R?.focus()}function mt(){R?.remove(),R=null}var R,he=m(()=>{"use strict";R=null});function ye(){let e=T(),t=f();if(e==="tabs"){let s=$();return s!==null?s[t]:B()?.tabs[t]}else if(e==="search")return A()[t]}function ps(){let e=T();if(e==="tabs")return B()??void 0;if(e==="search"){let t=A()[f()];return t?N().find(s=>s.id===t.sessionId):void 0}}async function us(e){let t=e??ye();if(!t)return;let s=C();s!==null&&(await u({type:"OPEN_TAB",url:t.url,windowId:s}),I())}async function ms(e){let t=e??ye();t&&(await u({type:"OPEN_TAB_NEW_WINDOW",url:t.url}),I())}async function fs(e,t){let s=e??ye(),o=t??ps();if(!s||!o)return;let n=T();Q(`Remove "${s.title}" from session?`,async()=>{if(await u({type:"REMOVE_TAB_FROM_SESSION",sessionId:o.id,tabUrl:s.url}),b("Tab removed","success"),n==="search"){let r=await u({type:"GET_SESSIONS"}),{sortSessions:l}=await Promise.resolve().then(()=>(Y(),Se)),i=l(r,F());U(i),q(i);let a=A().filter(d=>!(d.url===s.url&&d.sessionId===o.id));if(K(a),a.length===0){let{exitSearchView:d}=await Promise.resolve().then(()=>(V(),we));d()}else f()>=a.length&&v(Math.max(0,a.length-1)),w()}else{let r=await u({type:"GET_SESSIONS"}),{sortSessions:l}=await Promise.resolve().then(()=>(Y(),Se)),i=l(r,F());U(i),q(i);let a=i.find(d=>d.id===o.id)??null;if(W(a),!a||a.tabs.length===0){let{exitTabsView:d}=await Promise.resolve().then(()=>(V(),we));d()}else f()>=a.tabs.length&&v(Math.max(0,a.tabs.length-1)),w()}})}async function vs(){let e=T(),t=ye(),s=ps();if(!t||!s)return;let o=t,n=s,l=N().filter(a=>a.id!==n.id);if(l.length===0){let a=function(d,c){ve(d,c,async y=>{if(!y||!y.trim()){b("Session name cannot be empty","error");return}let x=y.trim();if(N().some(Ke=>Ke.name.toLowerCase()===x.toLowerCase())){a(`"${x}" is already in use. Choose a different name:`,x);return}let ie=C();(await u({type:"CREATE_SESSION",name:x,tabs:[o],...ie!==null?{windowId:ie}:{}})).success?(await u({type:"REMOVE_TAB_FROM_SESSION",sessionId:n.id,tabUrl:o.url}),b(`Moved to new session "${x}"`,"success")):b("Failed to create session","error"),I()})};var i=a;a("No other sessions. Enter name for new session:","");return}pe({tab:o,fromSessionId:n.id}),P("sessions"),q(l),v(0),w()}async function Ae(){let e=T();if(e==="sessions"){let t=Ye();if(t!==null){let r=S()[f()];if(!r)return;let l=C()??0,i=await u({type:"MOVE_TAB_TO_SESSION",tab:t.tab,fromSessionId:t.fromSessionId,toSessionId:r.id,windowId:l});b(i.success?`Moved to "${r.name}"`:i.error??"Failed to move tab",i.success?"success":"error"),I();return}let s=le();if(s==="addAllTabs"||s==="addCurrentTab"){let r=S()[f()];if(!r)return;let l=C();if(s==="addAllTabs"&&l!==null){let i=await u({type:"GET_ALL_WINDOW_TABS",windowId:l,excludeGrouped:!0}),a=await u({type:"ADD_TABS_TO_SESSION",sessionId:r.id,tabs:i});b(a.success?`Added ${a.addedCount??0} tab(s) to "${r.name}"`:a.error??"Failed to add tabs",a.success?"success":"error")}else if(s==="addCurrentTab"){let i=await u({type:"GET_CURRENT_TAB"});if(i){let a=await u({type:"ADD_TAB_TO_SESSION",sessionId:r.id,tab:i});b(a.success?`Added tab to "${r.name}"`:a.error??"Failed",a.success?"success":"error")}}I();return}let{openSession:o}=await Promise.resolve().then(()=>(xe(),Oe));await o()}else if(e==="tabs"){let t=ye(),s=B();if(!t||!s)return;let o=C();if(o===null)return;await u({type:"OPEN_SEARCH_RESULT_TAB",url:t.url,sessionId:s.id,windowId:o}),I()}else if(e==="search"){let s=A()[f()];if(!s)return;let o=C();if(o===null)return;await u({type:"OPEN_SEARCH_RESULT_TAB",url:s.url,sessionId:s.sessionId,windowId:o}),I()}}async function bs(){let t=A()[f()];if(!t)return;let o=N().find(r=>r.id===t.sessionId);if(!o)return;let n=o.tabs.map(r=>r.url);await u({type:"OPEN_TABS_NEW_WINDOW",urls:n,sessionId:o.id}),I()}var vt=m(()=>{"use strict";G();E();Z();fe();j();z();V()});function gs(e){return Array.from(e.querySelectorAll(".help-item")).filter(t=>!t.hidden)}function to(e,t){let s=e.querySelector(".help-body");if(!s)return;let o=4,n=t.offsetTop,r=n+t.offsetHeight,l=s.scrollTop,i=l+s.clientHeight,a=Math.max(0,s.scrollHeight-s.clientHeight);n<l+o?s.scrollTop=Math.max(0,Math.min(n-o,a)):r>i-o&&(s.scrollTop=Math.min(r-s.clientHeight+o,a))}function hs(){let e=p();if(!e)return;let t=gs(e);if(t.length===0){D=0;return}D=Math.max(0,Math.min(t.length-1,D)),t.forEach((o,n)=>o.classList.toggle("selected",n===D));let s=t[D];s&&to(e,s)}function bt(){let e=p();if(!e)return;let s=(e.querySelector(".help-search")?.value??"").trim().toLowerCase();e.querySelectorAll(".help-item").forEach(r=>{let l=(r.textContent??"").toLowerCase();r.hidden=s!==""&&!l.includes(s)}),e.querySelectorAll(".help-section").forEach(r=>{let l=Array.from(r.querySelectorAll(".help-item")).some(i=>!i.hidden);r.hidden=!l});let o=Array.from(e.querySelectorAll(".help-item")).some(r=>!r.hidden),n=e.querySelector(".help-empty");n&&(n.hidden=o),D=0,hs()}function ws(){let e=p();if(!e)return;let t=e.querySelector(".help-search"),s=e.querySelector(".help-modal pre.caret-block");if(!t||!s)return;let o=document.createElement("span");o.textContent="\xA0",s.replaceChildren(document.createTextNode(t.value),o)}function so(){let e=p();if(!e)return;let t=e.querySelector(".help-search");t&&(t.classList.add("insert-mode"),_("insert"),H("insert"),ws())}function Ss(){p()?.querySelector(".help-search")?.classList.remove("insert-mode"),_("normal"),H("normal")}function ys(e){let t=e.toLowerCase();if(t==="escape"||e==="?"){Ts();return}switch(t){case"i":so();break;case"j":case"arrowdown":He(1);break;case"k":case"arrowup":He(-1);break}}function xs(e){if(e==="Escape"){Ss();return}if(e==="Enter"){Ss();return}if(e==="ArrowDown"){He(1);return}if(e==="ArrowUp"){He(-1);return}let s=p()?.querySelector(".help-search");if(s){if(e==="Backspace")s.value=s.value.slice(0,-1);else if(e==="Delete")s.value="";else if(e.length===1)s.value+=e;else return;ws(),bt()}}function He(e){let t=p();if(!t)return;let s=gs(t);s.length!==0&&(D=Math.max(0,Math.min(s.length-1,D+e)),hs())}function oo(){Te=!0,D=0;let e=p();if(!e)return;let t=e.querySelector(".help-modal");if(!t)return;let s=e.querySelector(".help-search");s&&(s.value="",s.classList.remove("insert-mode")),bt(),t.classList.add("show")}function Ts(){Te=!1;let e=p();if(e){e.querySelector(".help-modal")?.classList.remove("show");let t=e.querySelector(".help-search");t&&(t.value="",t.classList.remove("insert-mode")),bt()}_("normal"),H("normal")}function Es(){Te?Ts():oo()}function Re(){return Te}function Is(){Te=!1,D=0}var Te,D,Be=m(()=>{"use strict";M();E();se();Te=!1,D=0});function De(){let t=p()?.querySelector(".search-input");t&&t.classList.add("insert-mode"),_s("")}function St(){let t=p()?.querySelector(".search-input");t&&t.classList.remove("insert-mode")}function _s(e){let s=p()?.querySelector(".palette pre.caret-block");if(!s)return;let o=document.createTextNode(e),n=document.createElement("span");n.textContent=(e.length>0,"\xA0"),s.replaceChildren(o,n)}function Ls(e){if(Re()){xs(e);return}if(e==="Escape"){_("normal"),H("normal"),St(),ut();return}if(e==="Enter"){Ae();return}if(e==="ArrowDown"){X(1);return}if(e==="ArrowUp"){X(-1);return}let s=p()?.querySelector(".search-input");if(s){if(e==="Backspace")s.value=s.value.slice(0,-1);else if(e==="Delete")s.value="";else if(e.length===1)s.value+=e;else return;_s(s.value),s.dispatchEvent(new Event("input",{bubbles:!0}))}}var Fe=m(()=>{"use strict";E();se();M();he();V();vt();Be()});var we={};k(we,{destroy:()=>I,enterSearchView:()=>ht,enterTabsView:()=>gt,exitSearchView:()=>qe,exitTabsView:()=>Ve,move:()=>X});function Pe(){let t=p()?.querySelector(".search-input");t&&(t.value="")}function gt(e){let t=S(),s=e??t[f()];s&&(W(s),P("tabs"),de(null),v(0),Pe(),w())}function Ve(){let e=B()?.id;if(P("sessions"),W(null),de(null),v(0),Pe(),e){let s=S().findIndex(o=>o.id===e);s>=0&&v(s)}w()}function ht(){P("search"),v(0),_("insert"),Pe(),De(),H("insert");let e=lt("",N());K(e),w()}function qe(){P("sessions"),K([]),W(null),v(0),_("normal"),St(),H("normal"),Pe(),w()}function X(e){let t=T(),s;if(t==="sessions")s=S().length;else if(t==="tabs"){let r=$();s=r!==null?r.length:B()?.tabs.length??0}else s=A().length;if(s===0)return;let o=f(),n=Math.max(0,Math.min(s-1,o+e));v(n),w()}function I(){ot(),mt(),Is(),Je(!1),v(0),_("normal"),P("sessions"),W(null),de(null),et(null),pe(null),Qe(""),K([])}var V=m(()=>{"use strict";E();Y();M();z();he();Fe();se();Be()});var Oe={};k(Oe,{confirmDeleteSession:()=>xt,deactivateSessionAndCloseTabs:()=>yt,deleteSessionAndCloseTabs:()=>Tt,openSession:()=>ro,openSessionInCurrentWindow:()=>Ms,openSessionInNewWindow:()=>wt,reloadSessions:()=>oe,renameSession:()=>Et,saveNewSession:()=>no,toggleSort:()=>It});async function ro(){return Ms()}async function Ms(e){let t=S(),s=e??t[f()];if(!s)return;let o=C();if(o===null)return;let n=s.tabs.map(r=>r.url);await u({type:"OPEN_TABS",urls:n,windowId:o,sessionId:s.id}),b(`Opened "${s.name}"`,"success"),I()}async function wt(e){let t=S(),s=e??t[f()];if(!s)return;let o=s.tabs.map(r=>r.url),n=await u({type:"OPEN_TABS_NEW_WINDOW",urls:o,sessionId:s.id});n.success&&n.windowId!==void 0&&(s.lastUsed=Date.now(),await u({type:"SAVE_SESSION",session:s}),b(`Opened "${s.name}" in new window`,"success")),I()}async function yt(){let e=J();if(!e){b("No active session to deactivate","error");return}Q(`Deactivate "${e.name}" and close all session tabs?`,async()=>{let t=C(),s={type:"DEACTIVATE_SESSION_AND_CLOSE_TABS"};t!==null&&(s.windowId=t);let o=await u(s);o.success?(b(`Deactivated "${o.sessionName}" and closed ${o.closedCount} tab(s)`,"success"),ce(null),await oe()):b(o.error??"Failed to deactivate session","error")})}async function xt(e){let t=S(),s=e??t[f()];s&&Q(`Delete session "${s.name}"?`,async()=>{await u({type:"DELETE_SESSION",sessionId:s.id}),b(`Deleted "${s.name}"`,"success"),J()?.id===s.id&&ce(null),await oe();let o=S();f()>=o.length&&v(Math.max(0,o.length-1)),w()})}async function Tt(e){let t=S(),s=e??t[f()];s&&Q(`Delete "${s.name}" and close all its tabs?`,async()=>{let o=await u({type:"DELETE_SESSION_AND_CLOSE_TABS",sessionId:s.id});o.success?b(`Deleted "${o.sessionName??s.name}" and closed ${o.closedCount??0} tab(s)`,"success"):b(o.error??"Failed","error"),await oe();let n=S();f()>=n.length&&v(Math.max(0,n.length-1)),w()})}async function Et(e){let t=S(),s=e??t[f()];if(!s)return;let o=s;function n(r,l){ve(r,l,async i=>{if(!i||!i.trim()){b("Name cannot be empty","error");return}let a=i.trim();if(N().some(c=>c.id!==o.id&&c.name.toLowerCase()===a.toLowerCase())){n(`"${a}" is already in use. Choose a different name:`,a);return}o.name=a,await u({type:"SAVE_SESSION",session:o}),b(`Renamed to "${a}"`,"success"),await oe(),w()})}n(`Rename "${o.name}" to:`,o.name)}async function no(e,t){let s=C(),o=[];if(t&&s!==null)o=await u({type:"GET_ALL_WINDOW_TABS",windowId:s,excludeGrouped:!0});else if(!t){let r=await u({type:"GET_CURRENT_TAB"});r&&(o=[r])}if((await u({type:"CREATE_SESSION",name:e.trim(),tabs:o,...s!==null?{windowId:s}:{}})).success){if(b(`Created session "${e.trim()}"`,"success"),await oe(),s!==null){let[r,l]=await Promise.all([u({type:"GET_ACTIVE_SESSION",windowId:s}),u({type:"GET_OPEN_SESSION_IDS"})]);ce(r),tt(l)}w()}else b("Failed to create session","error")}async function oe(){let e=await u({type:"GET_SESSIONS"}),t=Ce(e,F());U(t),T()==="sessions"&&q(t)}async function It(){let t=F()==="recent"?"alpha":"recent";Ze(t);let s=Ce(N(),t);U(s),q(s),v(0),w()}var xe=m(()=>{"use strict";G();E();Z();fe();j();Y();z();V()});function Cs(e,t){let s=e.pendingKey;if(s!==null&&t===s){let o=ks[s];if(o!==void 0)return{next:{buffer:"",pendingKey:null},result:{kind:"command",name:o}}}return t in ks?{next:{buffer:t,pendingKey:t},result:{kind:"none"}}:{next:{buffer:"",pendingKey:null},result:{kind:"none"}}}var ks,Ns=m(()=>{"use strict";ks={d:"dd",f:"ff"}});function We(){_t={buffer:"",pendingKey:null},re!==null&&(clearTimeout(re),re=null)}function io(e){re!==null&&clearTimeout(re),re=setTimeout(()=>{As(e),We()},500)}function As(e){let t=T(),s=S();if(e==="O"){t==="sessions"?wt():t==="tabs"?ms():t==="search"&&bs();return}if(e==="D"){t==="sessions"&&xt();return}switch(e.toLowerCase()){case"j":case"arrowdown":X(1);break;case"k":case"arrowup":X(-1);break;case"enter":Ae();break;case"i":_("insert"),H("insert"),De();break;case"escape":t==="search"?qe():t==="tabs"?Ve():I();break;case"l":t==="sessions"&&gt();break;case"h":t==="tabs"?Ve():t==="search"&&qe();break;case"r":t==="sessions"&&Et();break;case"s":t==="sessions"&&It();break;case"o":e==="o"&&(t==="tabs"||t==="search")&&us();break;case"d":e==="d"&&t==="sessions"&&yt();break;case"m":(t==="tabs"||t==="search")&&vs();break;case"n":t==="sessions"&&le()==="addCurrentTab"&&Lt();break}}async function ze(e,t){if(Me()){let n=e.toLowerCase();return n==="enter"?Yt():n==="escape"&&Xt(),!0}if(be()){let n=e.toLowerCase();return n==="escape"?ke():n==="enter"&&it(),!0}if(e.toLowerCase()==="q")return We(),I(),!0;if(Re())return ys(e),!0;if(e==="?")return Es(),!0;let{next:s,result:o}=Cs(_t,e);if(_t=s,o.kind==="command"){switch(We(),o.name){case"gg":v(0);break;case"dd":T()==="sessions"?Tt():(T()==="tabs"||T()==="search")&&fs();break;case"ff":ht();break}return!0}return s.pendingKey!==null?(io(e),!0):(We(),As(e),!0)}var _t,re,Os=m(()=>{"use strict";E();xe();vt();V();Be();fe();j();se();Fe();Hs();Ns();_t={buffer:"",pendingKey:null},re=null});var Bs={};k(Bs,{registerKeyboardHandler:()=>co,unregisterKeyboardHandler:()=>po});function lo(e,t){let o=p()?.querySelector(t);if(o){if(e==="Backspace")o.value=o.value.slice(0,-1);else if(e==="Delete")o.value="";else if(e.length===1)o.value+=e;else return;o.dispatchEvent(new Event("input",{bubbles:!0}))}}function Rs(e){if(!Ge()||ao.has(e.key)||(e.ctrlKey||e.metaKey)&&!e.altKey)return;e.stopImmediatePropagation(),e.stopPropagation(),e.preventDefault();let t=je();if(be()){let s=e.key.toLowerCase();s==="escape"||s==="enter"?ze(e.key,e.shiftKey):lo(e.key,".prompt-input");return}if(Me()){let s=e.key.toLowerCase();(s==="escape"||s==="enter")&&ze(e.key,e.shiftKey);return}if(t==="insert"){Ls(e.key);return}ze(e.key,e.shiftKey)}function co(){window.addEventListener("keydown",Rs,!0)}function po(){window.removeEventListener("keydown",Rs,!0)}var ao,Ds=m(()=>{"use strict";E();M();Os();Fe();j();fe();ao=new Set(["Shift","Control","Alt","Meta","CapsLock"])});var $e={};k($e,{getTemplate:()=>uo});function uo(){return`
            <style>${jt()}</style>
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
        `}var Ue=m(()=>{"use strict";rt()});async function mo(){let{sendMessage:e}=await Promise.resolve().then(()=>(G(),ue));await e({type:"CLEAN_EXIT"})}async function fo(e){let{getVisible:t,setVisible:s,setSelectSessionFor:o}=await Promise.resolve().then(()=>(E(),L));if(t()){let{destroy:c}=await Promise.resolve().then(()=>(V(),we));c();return}if(o(e),await Ps(),e==="addCurrentTab"){let{getSessions:c}=await Promise.resolve().then(()=>(E(),L));if(c().length===0){await Lt();return}}let{createShadowRoot:n}=await Promise.resolve().then(()=>(M(),Ie)),{getTemplate:r}=await Promise.resolve().then(()=>(Ue(),$e)),l=n();l.innerHTML=r();let i=l.querySelector(".search-input");i&&i.addEventListener("input",()=>{Promise.resolve().then(()=>(E(),L)).then(c=>{Promise.resolve().then(()=>(Y(),Se)).then(y=>{Promise.resolve().then(()=>(z(),ge)).then(x=>{let ne=i.value,ie=c.getView();if(ie==="search"){let ae=y.searchAllTabs(ne,c.getSessions());c.setSearchResults(ae),c.setSelected(0)}else if(ie==="tabs"){let Ke=c.getFocusedSession()?.tabs??[];if(ne.trim()){let Mt=ne.toLowerCase();c.setFilteredTabs(Ke.filter(kt=>kt.title.toLowerCase().includes(Mt)||kt.url.toLowerCase().includes(Mt)))}else c.setFilteredTabs(null);c.setSelected(0)}else{let ae=y.filterSessions(c.getSessions(),ne);c.setFiltered(ae),c.setSelected(0)}x.render()})})})});let{render:a}=await Promise.resolve().then(()=>(z(),ge));a();let{createHiddenInput:d}=await Promise.resolve().then(()=>(he(),ft));d(),s(!0)}async function vo(e){let{getVisible:t,setVisible:s}=await Promise.resolve().then(()=>(E(),L));if(!t()){await Ps();let{createShadowRoot:i}=await Promise.resolve().then(()=>(M(),Ie)),{getTemplate:a}=await Promise.resolve().then(()=>(Ue(),$e)),d=i();d.innerHTML=a();let{render:c}=await Promise.resolve().then(()=>(z(),ge));c(),s(!0)}let{showPrompt:o}=await Promise.resolve().then(()=>(j(),at)),{saveNewSession:n}=await Promise.resolve().then(()=>(xe(),Oe)),{getSessions:r}=await Promise.resolve().then(()=>(E(),L));function l(i,a){o(i,a,async d=>{if(!d||!d.trim()){let{showToast:x}=await Promise.resolve().then(()=>(Z(),Le));x("Session name cannot be empty","error");return}let c=d.trim();if(r().some(x=>x.name.toLowerCase()===c.toLowerCase())){l(`"${c}" is already in use. Choose a different name:`,c);return}await n(c,e)})}l("Enter session name:","")}async function Lt(){let{getVisible:e,setVisible:t}=await Promise.resolve().then(()=>(E(),L));if(!e()){let{createShadowRoot:i}=await Promise.resolve().then(()=>(M(),Ie)),{getTemplate:a}=await Promise.resolve().then(()=>(Ue(),$e)),d=i();d.innerHTML=a();let{render:c}=await Promise.resolve().then(()=>(z(),ge));c();let{createHiddenInput:y}=await Promise.resolve().then(()=>(he(),ft));y(),t(!0)}let{showPrompt:s}=await Promise.resolve().then(()=>(j(),at)),{saveNewSession:o}=await Promise.resolve().then(()=>(xe(),Oe)),{getSessions:n}=await Promise.resolve().then(()=>(E(),L)),{destroy:r}=await Promise.resolve().then(()=>(V(),we));function l(i,a){s(i,a,async d=>{if(!d||!d.trim()){let{showToast:x}=await Promise.resolve().then(()=>(Z(),Le));x("Session name cannot be empty","error");return}let c=d.trim();if(n().some(x=>x.name.toLowerCase()===c.toLowerCase())){l(`"${c}" is already in use. Choose a different name:`,c);return}await o(c,!1),r()})}l("Enter session name:","")}async function Ps(){let{setSessions:e,setFiltered:t,setCurrentWindowId:s,setActiveSession:o,setOpenSessionIds:n,getSortBy:r}=await Promise.resolve().then(()=>(E(),L)),{sendMessage:l}=await Promise.resolve().then(()=>(G(),ue)),{sortSessions:i}=await Promise.resolve().then(()=>(Y(),Se));try{let a=await l({type:"GET_SESSIONS"}),d=await l({type:"GET_CURRENT_WINDOW_ID"}),[c,y]=await Promise.all([l({type:"GET_ACTIVE_SESSION",windowId:d}),l({type:"GET_OPEN_SESSION_IDS"})]),x=i(a,r());e(x),t(x),s(d),o(c),n(y)}catch(a){console.error("tab-sessionizer: failed to load data",a),e([]),t([])}}var Fs,Hs=m(()=>{Fs=window;typeof Fs.__TAB_SESSIONIZER_LOADED__>"u"&&(Fs.__TAB_SESSIONIZER_LOADED__=!0,Promise.resolve().then(()=>(Ds(),Bs)).then(e=>e.registerKeyboardHandler()),Promise.resolve().then(()=>(G(),ue)).then(e=>e.registerPushListener()),Promise.resolve().then(()=>(G(),ue)).then(e=>{e.onPush(t=>{t.type==="TOGGLE_UI"?fo(t.selectSessionFor??null):t.type==="CLEAN_EXIT"?mo():t.type==="PROMPT_NEW_SESSION"?vo(t.addAllTabs??!1):t.type==="SHOW_TOAST"&&Promise.resolve().then(()=>(Z(),Le)).then(s=>s.showToast(t.message,t.toastType))})}))});Hs();})();
