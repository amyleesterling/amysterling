// The reading is how to say the recorded line. The separate scholarly
// transliteration records consonants and does not prescribe the vowels.
// The market calls are our own short phrases. Sources are in HANDOFF.md.
const words={
 menkaure:['King Menkaure','Iiu em hotep.','Welcome in peace.','jjw m ḥtp','king','Listen for “hotep.” Here it means peace. A version of this greeting survives on a stone monument made centuries after Menkaure.'],
 envoy:['Royal gift bearer','Ankh, wedja, seneb.','Life, prosperity and health!','ꜥnḫ wḏꜣ snb','king','The looped sign stands for life. Scribes often wrote this wish after a royal name. We imagined hearing it as the gift arrives.'],
 potter:['Potter','Henu nefer! Henu en mu!','A fine bowl! A bowl for water!','ḥnw nfr · ḥnw n mw','market','“Henu” is a pot or bowl. Listen for it twice. “Mu” means water. Could you shape a bowl that would hold some?'],
 jeweler:['Bead maker','Nebu! Hedj! Nebu!','Gold! Silver! Gold!','nbw · ḥḏ · nbw','market','The jeweler calls out two metals. Can you hear which one he names twice?'],
 lady:['Market trader','Sesher? Bedet?','Grain? Emmer wheat?','sšr · bdt','market','“Sesher” means grain. The trader wants a particular kind. Listen for the answer from across the street.'],
 grainseller:['Grain measurer','Bedet! Sesher nefer!','Emmer wheat! Fine grain!','bdt · sšr nfr','market','Emmer was a kind of wheat used to make bread. The potter and the grain measurer both say “nefer” when they praise their goods.'],
 steward:['Keeper of the linen','Menkhet neferet!','Fine clothes!','mnḫt nfrt','market','Can you hear the extra sound at the end of “neferet”? The word for clothing is grammatically feminine, so the adjective changes too.'],
 baker:['Baker','Te! Te nefer!','Bread! Good bread!','t · t nfr','baker','The short sound “te” means bread. Turn the grain measurer’s wheat into flour and you are ready to watch the baker.'],
 captain:['Boat captain','Depet neferet!','A fine boat!','dpt nfrt','market','“Depet” means boat. Can you spot a little boat among the signs? It helps tell you what the word is about.'],
 dockworker:['Dockworker','Depet her iteru!','A boat on the Nile!','dpt ḥr jtrw','market','The word “iteru” means river. In Egypt, the river often meant the Nile. Look for the water at the end of the market.']
}
export const lines=Object.fromEntries(Object.entries(words).map(([id,[name,reading,meaning,script,stop,note]])=>
 [id,{id,name,reading,meaning,script,stop,note,url:new URL(id+'.mp3',import.meta.url).href}]))
export function spokenRole(scene,key){
 if(!Object.hasOwn(lines,key))return null
 const place=lines[key].stop
 if(scene===8&&place!=='king'||scene===9&&key==='baker'||(scene===5||scene===6)&&place==='king')return lines[key]
 return null
}
