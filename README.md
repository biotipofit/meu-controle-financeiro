# Minhas Dívidas (app pessoal)

App instalável (PWA) para controlar cartões, faturas e quem deve quanto.

## Segurança
- Todos os dados ficam **só no aparelho**, no IndexedDB, criptografados com AES-GCM 256.
- A chave é protegida pela sua senha (PBKDF2-SHA256, 600 mil iterações) e, se ativar, pela biometria (WebAuthn + PRF).
- 3 senhas erradas seguidas: espera crescente (30 s, 1 min, 2 min...).
- Bloqueia sozinho após inatividade (padrão 3 min) e 30 s depois de sair do app.
- Nenhum servidor nosso, sem analytics, sem fontes externas. A única conexão externa permitida (CSP) é a API da Pluggy, e só quando você manda sincronizar.
- Este código não contém nenhum dado seu: pode ficar num repositório público sem risco.

## Arquivos
index.html, styles.css, vault.js (criptografia), app.js (telas), sw.js (offline), manifest.webmanifest, ícones.
