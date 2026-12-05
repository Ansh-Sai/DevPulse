import dns from "node:dns/promises";
import net from "node:net";

function privateV4(ip: string) {
  const p = ip.split(".").map(Number);
  if (p.length !== 4) return true;
  const [a,b] = p;
  return a===0 || a===10 || a===127 || (a===169&&b===254) ||
    (a===172&&b>=16&&b<=31) || (a===192&&b===168) || a>=224;
}
function privateV6(ip: string) {
  const x=ip.toLowerCase();
  return x==="::" || x==="::1" || x.startsWith("fc") || x.startsWith("fd") || x.startsWith("fe80:");
}
export async function assertPublicUrl(raw: string): Promise<URL> {
  let u: URL;
  try { u=new URL(raw); } catch { throw new Error("Enter a valid URL."); }
  if (!["http:","https:"].includes(u.protocol)) throw new Error("Only HTTP and HTTPS URLs are supported.");
  if (u.username || u.password) throw new Error("URLs containing credentials are not allowed.");
  const host=u.hostname.toLowerCase();
  if (host==="localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host==="metadata.google.internal") {
    throw new Error("Local and internal hostnames are not allowed.");
  }
  const ipType=net.isIP(host);
  if (ipType===4 && privateV4(host)) throw new Error("Private or reserved IP addresses are not allowed.");
  if (ipType===6 && privateV6(host)) throw new Error("Private or reserved IP addresses are not allowed.");
  if (!ipType) {
    const records=await dns.lookup(host,{all:true,verbatim:true}).catch(()=>[]);
    if (!records.length) throw new Error("Hostname could not be resolved.");
    if (records.some(r => net.isIP(r.address)===4 ? privateV4(r.address) : privateV6(r.address))) {
      throw new Error("URL resolves to a private or reserved IP address.");
    }
  }
  return u;
}
