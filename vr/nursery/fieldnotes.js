// Lengths describe the zoo reconstructions. These giants are known from
// incomplete skeletons, and published estimates differ.
const giants=[
 ['patago','Patagotitan',101,'Early Cretaceous','37.5 m (123 ft)','Chubut, Argentina · Cerro Barcino Formation',
  'This plant eater needed a lot of leaves.',
  'Four thick legs supported a long neck and tail.',
  'At least six giants left bones at one site. A thigh bone alone was longer than a tall adult!',
  '10.1098/rspb.2017.1219'],
 ['argentino','Argentinosaurus',96,'Late Cretaceous','35 m (115 ft)','Neuquén, Argentina · Huincul Formation',
  'Its neck let it reach plants far from its feet.',
  'Computer models suggest a slow, steady walk.',
  'We have only a few of its enormous bones. One back vertebra stood taller than many children.',
  '10.1371/journal.pone.0078733'],
 ['dread','Dreadnoughtus',76,'Late Cretaceous','26 m (85 ft)','Santa Cruz, Argentina · Cerro Fortaleza Formation',
  'A long-necked plant eater.',
  'It carried its weight on four sturdy legs.',
  'The large skeleton included both a thigh bone and an upper arm bone. Growth marks suggest it was still growing.',
  '10.1038/srep06196']
];
const pages=new Map(giants.map(([id,title,age,period,length,site,diet,movement,fossil,doi])=>[id,{
 id,title,age,period,length,site,diet,movement,fossil,measure:'Model length',place:'Argentina',
 date:'About '+age+' million years ago',link:'https://doi.org/'+doi,
 scan:'assets/brand/'+id+'-scan.webp'
}]));
export function fieldNote(id){
 const data=pages.get(id);
 if(data?.scan&&!data.image){data.image=new Image();data.image.src=data.scan}
 return data;
}
