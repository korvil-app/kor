// Kor — visão: câmera frontal/traseira ou tela, analisando luz, cores e movimento (parte do Chat Ao Vivo, sem API)
window.KORVIL_CHAT_PARTS=window.KORVIL_CHAT_PARTS||{};
window.KORVIL_CHAT_PARTS['Kor']={nome:'Kor',funcao:'visão: câmera frontal/traseira ou tela, analisando luz, cores e movimento',
async abrir(modo){this.parar();this.stream=modo==='tela'?await navigator.mediaDevices.getDisplayMedia({video:true}):await navigator.mediaDevices.getUserMedia({video:{facingMode:modo==='traseira'?'environment':'user'},audio:false});return this.stream},
parar(){this.stream&&this.stream.getTracks().forEach(t=>t.stop());this.stream=null},
analisar(video){if(!video||!video.videoWidth)return 'A câmera ainda não abriu.';
 const c=document.createElement('canvas');c.width=64;c.height=48;const x=c.getContext('2d');x.drawImage(video,0,0,64,48);const d=x.getImageData(0,0,64,48).data;let r=0,g=0,b=0,luz=0,mov=0;
 for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];luz+=(d[i]+d[i+1]+d[i+2])/3;if(this.ant)mov+=Math.abs(d[i]-this.ant[i])}
 const n=d.length/4;r/=n;g/=n;b/=n;luz/=n;this.ant=new Uint8ClampedArray(d);
 const cor=r>g&&r>b?'vermelho/laranja':g>r&&g>b?'verde':b>r&&b>g?'azul':'neutro';
 return `Vejo imagem ${luz<60?'escura':luz>180?'bem clara':'com luz média'}, cor predominante ${cor}, ${mov/n>8?'com movimento':'quase parada'}. Sem API eu não reconheço objetos nem cena completa.`}
};
