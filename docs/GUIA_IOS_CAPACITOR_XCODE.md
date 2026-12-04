# Guia Completo: PWA no iPhone e Empacotamento iOS (Capacitor + Xcode)

Este guia cobre os dois caminhos para rodar o **Academia Blindão** no iPhone usando exatamente a mesma base de código:
1. **Caminho Imediato (Gratuito, sem Mac):** Instalação como **PWA** pela tela inicial do Safari no iPhone.
2. **Caminho App Store (Nativo iOS):** Empacotamento com **Capacitor + Xcode** (via Mac físico ou build em nuvem a partir do Windows).

---

## Parte 1 — Instalação Imediata como PWA no iPhone (Sem App Store)

1. Gere o build de produção:
   ```powershell
   npm.cmd run build
   ```
2. Publique a pasta `dist/` em um domínio **HTTPS** (requisito obrigatório do iOS para Service Worker e PWA), como **Vercel**, **Cloudflare Pages** ou **Netlify** (todos gratuitos no plano inicial).
3. Abra a URL no **Safari do iPhone**.
4. Toque no ícone **Compartilhar** (quadrado com seta para cima) -> **Adicionar à Tela de Início** -> **Adicionar**.
5. O app abrirá em tela cheia (`display: standalone`), com ícone próprio (`apple-touch-icon-180.png`), respeito ao Notch/Dynamic Island (`viewport-fit=cover`) e cache offline dos exercícios já visitados.

---

## Parte 2 — Empacotamento Nativo iOS com Capacitor + Xcode

> **Importante para quem desenvolve no Windows:** O `npm run build` e o `npx cap sync ios` preparam todo o código web e nativo, mas a compilação final do binário `.ipa` e a assinatura digital exigem o **Xcode em macOS** + conta no **Apple Developer Program** (US\$ 99/ano).

### Passo 1 — Gerar o projeto iOS (uma única vez)
No diretório do projeto:
```bash
npm install
npm run build
npx cap add ios
```
Isso cria a pasta `ios/` com o projeto Xcode configurado usando `capacitor.config.ts` (`appId: br.com.academiablindao.app`, `webDir: dist`).

### Passo 2 — Sincronizar alterações web para o iOS
Sempre que alterar o código React/Tailwind:
```bash
npm run build:ios
# (equivale a: npm run build && npx cap sync ios)
```

### Passo 3 — Abrir e configurar no Xcode (em um Mac)
```bash
npx cap open ios
```
Dentro do Xcode:
1. Clique em **App** no navegador de arquivos à esquerda -> aba **Signing & Capabilities**.
2. Marque **Automatically manage signing**, selecione seu **Team** (Apple Developer) e confirme o **Bundle Identifier** (`br.com.academiablindao.app` ou seu domínio reverso).
3. Em **General -> Deployment Info**, confirme **iOS 15.0+** e orientação **Portrait**.
4. Em **App -> App -> Assets.xcassets -> AppIcon**, arraste `public/icons/icon-512-maskable.png` (ou gere o ícone 1024×1024 a partir do SVG em `scripts/generate-media.mjs`).
5. **Teste em dispositivo real ou Simulador:** selecione um iPhone no topo do Xcode e pressione **Run (`⌘R`)**. Valide:
   - Vídeo reproduz inline sem abrir fullscreen (`playsinline`);
   - Botão **Câmera Lenta (0.5x)** altera a velocidade suavemente;
   - Feedback háptico (`@capacitor/haptics`) funciona nos botões e no fim do cronômetro;
   - Respeito seguro ao Notch / Dynamic Island / barra inferior.

### Passo 4 — Enviar para TestFlight e App Store Connect
1. No Xcode, selecione **Any iOS Device (arm64)** no seletor de destino.
2. Menu **Product -> Archive**.
3. Na janela **Organizer**, clique em **Distribute App -> App Store Connect -> Upload**.
4. Acesse [App Store Connect](https://appstoreconnect.apple.com), teste via **TestFlight** no seu iPhone e submeta para revisão.

---

## Parte 3 — Alternativa Sem Mac Físico (Desenvolvendo no Windows)

Se você não tiver um Mac local, pode compilar e enviar o app iOS diretamente da nuvem usando este mesmo repositório Git:
- **Codemagic** (integração nativa com Capacitor + macOS M2, plano gratuito mensal para builds de teste);
- **Ionic Appflow** (CI/CD oficial do Capacitor para App Store e TestFlight);
- **GitHub Actions (`runs-on: macos-latest`)** com `npm ci && npm run build && npx cap sync ios && xcodebuild archive`.

---

## Parte 4 — Checklist de Aprovação na App Store (Evitar Rejeições)

- [ ] **Guideline 4.2 (Funcionalidade Mínima):** O app já opera 100% offline-first, possui feedback tátil nativo (`@capacitor/haptics`), cronômetro resiliente e navegação nativa em abas — garanta que as capturas de tela mostrem o player visual, a busca e o Modo Treino.
- [ ] **Guideline 4.8 (Login Social):** Atualmente o app não exige login (ideal para aprovação rápida). Se futuramente habilitar login com Google no Supabase, inclua obrigatoriamente **Sign in with Apple**.
- [ ] **Guideline 5.1.1 (Privacidade e Exclusão de Conta):** Ao ativar contas opcionais, inclua URL pública de Política de Privacidade e opção de excluir a conta dentro do app.
- [ ] **Categoria Saúde & Fitness:** O aviso educativo já aparece no 1º acesso e permanece consultável pelo botão de informação no topo da Home.
