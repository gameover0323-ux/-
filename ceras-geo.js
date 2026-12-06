'use strict';
window.cerasGeo=(function geoFactory(){
 const MAX_AGE=90000,MAX_ACCURACY=500;
 function inRing(x,y,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;}return inside;}
 function distance(x,y,a,b){const sx=111320*Math.cos(y*Math.PI/180),sy=111132,ax=(a[0]-x)*sx,ay=(a[1]-y)*sy,bx=(b[0]-x)*sx,by=(b[1]-y)*sy,dx=bx-ax,dy=by-ay;const t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/(dx*dx+dy*dy||1)));return Math.hypot(ax+t*dx,ay+t*dy);}
 function contains(f,x,y,accuracy){if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(accuracy)||accuracy<0||accuracy>MAX_ACCURACY||!f?.bbox||f?.geometry?.type!=='MultiPolygon')return false;const [w,s,e,n]=f.bbox;if(x<=w||x>=e||y<=s||y>=n)return false;
  for(const poly of f.geometry.coordinates){if(!inRing(x,y,poly[0])||poly.slice(1).some(r=>inRing(x,y,r)))continue;let near=false;for(const r of poly)for(let i=1;i<r.length;i++)if(distance(x,y,r[i-1],r[i])<=accuracy+20){near=true;break;}if(!near)return true;}return false;
 }
 return {contains,MAX_AGE,MAX_ACCURACY};
})();
