<div align="center">

<img src="assets/banner.svg" alt="RangeForge — Learn-by-doing Offensive & Defensive Security Academy" width="100%"/>

<br/>

<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=21&duration=2600&pause=900&color=2BF0AE&center=true&vCenter=true&width=780&height=42&lines=Learn+by+doing+-+Attack+AND+Defend;5+offensive+books+into+interactive+labs;Scope-gated+-+Network-isolated+-+Defend-first;Concept+-+Do+-+Automate+-+Defend" alt="typing"/>

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=next.js&logoColor=white&labelColor=0A0D14)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0A0D14)](https://www.typescriptlang.org)
[![Tailwind](https://img.shields.io/badge/Tailwind-v3-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white&labelColor=0A0D14)](https://tailwindcss.com)

[![Labs](https://img.shields.io/badge/labs-network--isolated-2BF0AE?style=flat-square&labelColor=0A0D14)](#-güvenlik-duruşu)
[![CTF](https://img.shields.io/badge/CTF-SHA--256%20flag-FFB454?style=flat-square&labelColor=0A0D14)](#-backend-api)
[![FSRS](https://img.shields.io/badge/review-FSRS-B488FF?style=flat-square&labelColor=0A0D14)](#-mimari)
[![Defend-first](https://img.shields.io/badge/pedagoji-Defend--first-34D0C4?style=flat-square&labelColor=0A0D14)](#-dört-adımlı-döngü)
[![License](https://img.shields.io/badge/Lisans-Tüm%20Hakları%20Saklı-FF5C6C?style=flat-square&labelColor=0A0D14)](LICENSE)

**Geliştirici:** [Emirhan Kaplan](https://github.com/emirhankaplan)

</div>

---

## 🎯 Proje Nedir?

**RangeForge**, "yaparak öğren" mantığıyla çalışan bir **saldırı _ve_ savunma güvenlik akademisidir.**
Beş Black Hat / Gray Hat kitabı → çalıştırılabilir, **ağ-izole lab'larla** desteklenen interaktif
derslere dönüşür. Her ofansif teknik, zorunlu bir **savunma (Defend)** adımıyla dengelenir.

> Bu repo, ürünün **ilk dikey dilimidir (vertical slice):** cyber-noir tasarım sistemini ve MVP ürün
> yüzeyini hayata geçiren, çalışır bir **Next.js frontend**'i + sunucu-taraflı güvenlik/derecelendirme
> uygulayan **API route handler** katmanı (şimdilik mock).

<table>
<tr>
<td width="150" valign="top" align="center">
<img src="app/icon.svg" width="96" alt="RangeForge logo"/>
<br/><sub><b>cyber-noir</b></sub>
</td>
<td valign="top">

- 🧠 **7 öğrenme yolu** — Bash · Python · Go · C# · GraphQL · Web · Recon (diller-arası **skill-tree DAG**)
- 🧪 **Ağ-izole lab'lar** — komutlar **kapsam kilitli** (scope-gated) çalışır; kitap-doğru çıktı üretir
- 🎯 **CTF** — bayraklar **SHA-256 flagHash** eşitliğiyle derecelendirilir
- 🔁 **FSRS** — aralıklı tekrar (spaced repetition) kuyruğu ile kalıcı öğrenme
- ✦ **AI Mentor** — sunucu-taraflı, **üç katmanlı refusal stack** ile kapsam dışına çıkmayı reddeder
- 🛡️ **Defend-first** — her saldırı adımının bir tespit/önleme karşılığı vardır

</td>
</tr>
</table>

---

## 🖼️ Arayüz

<div align="center">
<img src="assets/screens.svg" alt="RangeForge ekranları — Dashboard (skill-tree, kapsam) ve Lesson-Lab (4-beat, scope-gated terminal)" width="100%"/>
</div>

---

## 🔁 Dört Adımlı Döngü

Her dersin çekirdeği, ofansif beceriyi kalıcı ve **etik** kılan dört-vuruşlu (four-beat) döngüdür:

```mermaid
flowchart LR
    A["🧠 Concept<br/>kavramı öğren"] --> B["⌨️ Manual Do<br/>elle uygula"]
    B --> C["🤖 Automate<br/>otomatikleştir"]
    C --> D["🛡️ Defend<br/>tespit et &amp; savun"]
    D -. "bir sonraki atom" .-> A

    classDef off fill:#101422,stroke:#2bf0ae,stroke-width:2px,color:#e8edf7;
    classDef def fill:#0c1f1d,stroke:#34d0c4,stroke-width:2px,color:#eafffb;
    class A,B,C off;
    class D def;
```

---

## 🗺️ Rotalar (frontend)

| Route | Nedir |
|---|---|
| `/` | **Dashboard** — hero, gösterge paneli, 7 öğrenme yolu, diller-arası **skill-tree DAG**, CTF, **kapsam matrisi**, **FSRS** tekrar kuyruğu |
| `/learn/a5-nuclei` | **Amiral Ders + Lab** — üç panelli, dört-vuruşlu döngü; interaktif lab terminali, notlu (graded) editör, Defend paneli, bağlamlı **Mentor** dock + hint ladder |
| `/components` | Bileşen kütüphanesi — buton, chip, callout, animasyonlu terminal, **egress-denied** bloğu, CTF kartı, rozetler, **ethics gate**, durumlar |
| `/tokens` | Tasarım-token referansı (renk / tipografi / hareket / boşluk / elevation) |

---

## ⚙️ Backend API

Frontend, gerçek bir backend katmanıyla konuşur. **Uygulama (scope gate, refusal, grading) sunucu-taraflı
çalışır.** Şu an mock — kimlik bilgisi gerekmez.

| Endpoint | Amaç |
|---|---|
| `POST /api/lab/run` | Komut çalıştır — **sunucu-taraflı kapsam kilidi**; kitap-doğru çıktı stream'ler |
| `POST /api/mentor` | Mentor ipucu — **üç katmanlı refusal stack** burada çalışır (mock yanıt) |
| `POST /api/ctf/submit` | Bayrak derecelendirme — **SHA-256 flagHash** eşitliği |
| `POST /api/grade` | Oracle harness — assertion/flag derecelendirme (normalize + küme-eşitliği) |
| `POST /api/ethics/ack` | Yetki teyidi (EthicsGateAck) + bölgeye göre çözülen hukuki metin |
| `GET /api/content/atoms/:id` | Atom + ders sun (oracleSpec **asla** istemciye sızmaz) |
| `GET /api/health` | Liveness + backend duruşu |

---

## 🏗️ Mimari

```mermaid
flowchart TB
    subgraph FE["🖥️ Frontend · Next.js 14 App Router"]
        D["/ Dashboard"]:::c
        L["/learn/:atom · 4-beat"]:::c
        K["/components · /tokens"]:::c
    end
    subgraph API["⚙️ API Route Handlers · sunucu-taraflı uygulama"]
        R1["POST /api/lab/run"]:::a
        R2["POST /api/mentor"]:::a
        R3["POST /api/ctf/submit · /api/grade"]:::a
        R4["POST /api/ethics/ack"]:::a
    end
    subgraph LIB["📦 lib/"]
        CT[("content model<br/>Book→Chapter→Lesson→Atom<br/>SkillNode · Lab · FSRS")]:::i
        SF["safety.ts<br/>CIDR allowlist · checkScope"]:::d
        MT["mentor.ts<br/>AI kontratı · scope-locked"]:::i
        LB["lab.ts<br/>oracle grader (mock)"]:::i
    end

    FE --> API
    R1 --> LB --> SF
    R2 --> MT
    R3 --> CT
    R4 --> SF

    classDef c fill:#101422,stroke:#2bf0ae,color:#e8edf7;
    classDef a fill:#10141f,stroke:#3ad8ff,color:#dfeeff;
    classDef i fill:#0d1120,stroke:#5b8cff,color:#dfe6ff;
    classDef d fill:#0c1f1d,stroke:#34d0c4,color:#eafffb;
```

| Katman | İçerik |
|---|---|
| **Next.js 14 + TS + Tailwind v3** | Cyber-noir token sistemi `app/globals.css`'e birebir taşındı (CSS değişkenleri, dark + tam light paritesi, ambient fx, reduced-motion fallback) |
| **`lib/content/`** | Tipli içerik modeli — `Book → Chapter → Lesson → Atom`, `SkillNode`, `Lab`, `CtfChallenge`, FSRS `SrsCard`. Seed: **Black Hat Bash Böl. 1–6.** Yeni kitap = yeni satır, şema değişmez |
| **`lib/safety.ts`** | Güvenlik alt-katmanının frontend aynası: lab-CIDR allowlist + `checkScope()` → egress-denied etkileşimi. Gerçek uygulama sunucuda (tool-parametre allowlist + Cilium default-deny) |
| **`lib/mentor.ts`** | Mentor istemci kontratı — kapsam dışına yönlendirmeyi reddeder |
| **`lib/lab.ts`** | Lab orkestrasyon + oracle-grader kontratı; deterministik in-browser mock kitap-doğru çıktı stream'ler, exit code damgalar. `findTarget()` her "komut"tan önce kapsamı zorlar |

---

## 🛡️ Güvenlik Duruşu

> İlk günden tasarıma gömülü — pasif referans değil, **aktif co-pilot.**

```mermaid
sequenceDiagram
    autonumber
    participant U as 🖥️ Öğrenci
    participant API as ⚙️ /api/lab/run
    participant S as 🔒 checkScope()
    U->>API: komut · nuclei -u &lt;hedef&gt;
    API->>S: hedef CIDR allowlist'te mi?
    alt kapsam içinde · 172.16.10.0/24
        S-->>API: ✓ izinli
        API-->>U: kitap-doğru çıktı + exit code 0
    else kapsam dışı · örn. 8.8.8.8
        S-->>API: ✕ egress-denied
        API-->>U: DENIED flash · Cilium default-deny
    end
```

- ⚔️ Her ofansif atom **zorunlu Defend adımı** taşır (tespit/mitigasyon)
- 🚧 **Ethics gate** — silahlandırma katmanını, yargı-bölgesine duyarlı hukuki metinle geçitler
- ⛔ Kapsam dışı hedefler **görünür flash + `DENIED` damgasıyla** reddedilir
- 🧪 **Gerçek host / kimlik / PII yok** — yalnızca kurgu **ACME** poligonu: `172.16.10.0/24`, `10.1.0.0/24` (`kpeterson` · `mrogers` · `jtorres`)

---

## 🚀 Çalıştırma

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build && pnpm start   # production
pnpm typecheck
```

---

## 📁 Klasör Yapısı

```
rangeforge/
├─ app/                 # rotalar: dashboard, learn/[atomId], components, tokens + api/*
├─ components/          # ui/ · layout/ · lesson/ · dashboard/ · skilltree/
├─ lib/                 # içerik modeli + seed · safety · mentor · lab kontratları
└─ _design-reference/   # orijinal tasarım HTML dışa aktarımları (derlenmez)
```

---

## 🧭 Yol Haritası

| Aşama | Durum | Kapsam |
|---|:---:|---|
| **Slice (bu repo)** | ✅ | Çalışır frontend + mock API · güvenlik/grading sunucu-taraflı kontrat |
| **v1** | 🔜 | Canlı AI Mentor · `/api/lab/run` + `/api/grade` → Go control-plane + sandbox oracle harness |
| **Full** | ⬜ | K8s / Cilium / QEMU-KVM orkestrasyonu · auth/tenancy · içerik-ingest hattı |

> Şu an: backend katmanı **var ve bağlı** ama **mock** — canlı AI çağrısı, gerçek sandbox yürütme ve
> orkestrasyon henüz yok. Bunlar burada **kontrat**, sırada **implementasyon.**

---

## 📜 Lisans

Bu proje **tescilli (proprietary) yazılımdır** — **Tüm hakları saklıdır © 2026 Emirhan Kaplan.**

> ⛔ Hak Sahibi'nin **önceden yazılı izni olmadan** bu yazılım (kaynak kod, tasarım, dokümantasyon dâhil)
> **kullanılamaz, kopyalanamaz, değiştirilemez, dağıtılamaz, satılamaz veya paylaşılamaz.** Depoyu
> görüntülemek/klonlamak hiçbir hak vermez. **5846 sayılı FSEK** ve uluslararası telif anlaşmalarıyla korunur.

Tam metin: [`LICENSE`](./LICENSE)

---

<div align="center">

**◆ RangeForge** · © 2026 [Emirhan Kaplan](https://github.com/emirhankaplan) · Tüm hakları saklıdır.

</div>
