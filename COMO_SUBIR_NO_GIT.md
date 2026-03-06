# Como subir o projeto no Git

## 1. Instalar o Git (se ainda não tiver)

- Baixe em: https://git-scm.com/download/win  
- Instale e **reinicie o terminal** (ou o Cursor) depois.

## 2. No terminal, dentro da pasta do projeto

Abra o terminal na pasta `cryptofolio-hub-main` e rode:

```bash
# Inicializar repositório
git init

# Adicionar todos os arquivos (o .gitignore já ignora node_modules, dist, etc.)
git add .

# Primeiro commit
git commit -m "Initial commit: Cryptofolio Hub"
```

## 3. Criar repositório no GitHub/GitLab

- **GitHub:** https://github.com/new  
- Crie um repositório **vazio** (não marque "Add README").  
- Copie a URL do repositório (ex: `https://github.com/seu-usuario/cryptofolio-hub.git`).

## 4. Conectar e enviar

```bash
# Troque a URL pela do seu repositório
git remote add origin https://github.com/SEU-USUARIO/cryptofolio-hub.git

# Enviar para a branch main
git branch -M main
git push -u origin main
```

Se usar **GitLab** ou **Bitbucket**, use a URL que o site mostrar para “clone” e coloque no lugar de `origin`.

---

**Resumo:** Instale o Git → `git init` → `git add .` → `git commit -m "Initial commit"` → crie o repo no site → `git remote add origin URL` → `git push -u origin main`.
