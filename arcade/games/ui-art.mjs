export function consoleIcon(){return '<svg viewBox="0 0 32 28" aria-hidden="true"><path d="M5 5h22l3 5v13H2V10Z"/><path d="M9 5V2h14v3M7 11h18M10 15h12"/><circle cx="7" cy="19" r="1"/><circle cx="25" cy="19" r="1"/></svg>'}
export function handheldIcon(){return '<svg viewBox="0 0 24 30" aria-hidden="true"><rect x="3" y="2" width="18" height="26" rx="3"/><rect x="6" y="5" width="12" height="11" rx="1"/><path d="M7 19v6m-3-3h6"/><circle cx="16" cy="22" r="1"/><circle cx="19" cy="20" r="1"/></svg>'}
export function heartMarkup(health,max){return Array.from({length:max},(_,i)=>`<svg viewBox="0 0 18 16" class="health-heart ${i<health?'full':'empty'}" aria-hidden="true"><path d="M1 3h2V1h4v2h4V1h4v2h2v6h-2v2h-2v2h-2v2H7v-2H5v-2H3V9H1Z"/><path class="heart-shine" d="M4 4h3v2H4Z"/></svg>`).join('')}

export function profilePortrait(tint='cyrus'){const id=['cyrus','amber','felipe','piero'].includes(tint)?tint:'cyrus';return `<img src="assets/avatars/${id}.png" alt="Your Lab Rat">`}
