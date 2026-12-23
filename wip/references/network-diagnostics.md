# Bloxdhub network diagnostics

Checked 2026-12-19 from the Arena workspace. This records what was tested, not proof of which device closed the connection.

| Test | Result |
| --- | --- |
| DNS lookup for `bloxdhub.com` | Resolved to IPv4 addresses. |
| `curl -I https://github.com/` | HTTP 200, a permitted-host control. |
| `curl -v -I https://bloxdhub.com/workshop` | TCP connection reported; after TLS ClientHello, `SSL_ERROR_SYSCALL`; no HTTP response. |
| `curl -I http://bloxdhub.com/` | TCP connection reported, then empty HTTP reply. |
| Chromium after building its missing NSS/NSPR libraries | Launched, and loaded the then-existing local Mesh Maker prototype (subsequently removed). Bloxdhub navigation returned `net::ERR_CONNECTION_CLOSED`. |
| Page-reading service on the Workshop page | Returned page text; it does not provide a normal interactive browser or byte-preserving binary file download into this workspace. |

The workspace is configured for outbound connections only to a limited list of hosts, which does not include Bloxdhub or its media host. This is consistent with the direct failures. The tests cannot distinguish the precise networking component closing the connection, and do not prove a problem with Bloxdhub itself. DNS resolution and a reported TCP connection are not enough to establish that TLS or an HTTP request reached the website.

Chromium, its compiled libraries, and Playwright were placed under `/tmp` for testing; they are temporary environment files and are not included in this repository or guaranteed to persist. Repository files are saved in the session's working tree. They have not been committed or pushed unless Git status indicates otherwise.

To transfer files in a future session, the workspace would need approved access to the necessary Bloxdhub and media hosts, or an authorized export uploaded to the workspace. Browser installation alone does not change network permissions. A practical manual intake process is documented in [the Workshop import guide](../workshop/IMPORT-GUIDE.md).

## Later retry

A subsequent retry again produced `curl: (35) SSL_ERROR_SYSCALL` for `https://bloxdhub.com/workshop`, while the GitHub HTTPS control returned HTTP 200. The separate page-reading service still retrieved the public Workshop page. Three sampled mod pages (`Different aura`, `Item Frames [UPD]`, and `Secret Armors!`) returned descriptions and comments but no mod source code. Three sampled mesh pages (`Nissan GTR R32`, `Bed`, and `black bed`) displayed a code template whose `parts` array is a placeholder; the pages say the actual model parts are included when the copy button is used. The page reader cannot activate that button. No source code or mesh payload was extracted by this retry.

The temporary Chromium and Playwright installation from the earlier test was no longer present during this retry; Chromium was not rerun. The prior Chromium failure therefore remains a historical result rather than a new browser test. Public page visibility, site copy functionality in a user's browser, and redistribution permissions are distinct questions. The reviewed Terms of Service sections 5 and 14–15 describe user-content ownership, warn that community files are unverified, and reserve rights in protected site materials; they do not establish blanket permission for us to redistribute every item.

## GitHub name search follow-up

A public GitHub repository-name search for `bloxdhub` returned several similarly named projects. The MIT-licensed `bloxd-dog-died-dev/bloxdhub-browsing` README describes a generic browser simulation, not Bloxdhub Studio or a Workshop export. `xD-Moto78-Dx/BloxdHub` describes a separate Bloxd website; `blacksmithop/BloxdHub` describes a small documentation repository; `hackeracademy-cpu/Bloxdhub` has an `index.html`; `eshalzain3-source/Bloxdhub.com` has a README only. Their names alone do not establish an official relationship or contain evidence of the desired Studio source. The latter four had no license detected in the GitHub metadata. No files from these candidates were imported or executed. This small name search is not proof that no authorized source exists elsewhere.
