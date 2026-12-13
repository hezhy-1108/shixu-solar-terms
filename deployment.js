function readPublicSite(value){
 if(!value)return null
 const url=new URL(value)
 if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash){
  throw Error('PUBLIC_ORIGIN 必须为 HTTPS 网站根地址，例如 https://shixu.example.com')
 }
 return url
}
module.exports={publicSite:readPublicSite(process.env.PUBLIC_ORIGIN)}
