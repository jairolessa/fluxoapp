# Publicar o Fluxo de graça (uso pessoal)

Arquitetura: navegador -> Vercel (web) -> Render (API) -> Neon (PostgreSQL)

## 1. Aplicar as mudanças

O app já está no branch versao-web do repositório fluxoapp.
A API precisa do patch. Rode na pasta do seu computador, ajustando o caminho:

    cd fluxoapp_API
    git checkout -b deploy-web
    git apply /caminho/fluxoapp-api-deploy.patch
    ./mvnw test -Dtest='*IT,*Test'      # no Windows: mvnw.cmd
    cp -r .data ../fluxo-data-backup    # guarda o banco local
    git rm -r --cached .data hs_err_pid64220.log replay_pid64220.log
    git add -A && git commit -m "feat: preparar deploy para a versao web"
    git push -u origin deploy-web

Faça o merge dos dois branches na branch principal.
Só faça o merge da API se os testes passarem (eles não foram executados).
Quem atualizar um clone antigo da API terá a pasta .data apagada: copie antes.

Se a API já estiver no Render, crie as variáveis do passo 3 ANTES do merge.
Sem CORS_ALLOWED_ORIGINS a nova versão não sobe.

## 2. Banco: Neon (neon.com)

1. Crie um projeto, de preferência em uma região do leste dos EUA.
2. Copie os dados de conexão. O Neon mostra algo como:
   postgresql://USUARIO:SENHA@HOST/BANCO?sslmode=require
3. A API precisa de três valores separados:
   - DATABASE_URL = jdbc:postgresql://HOST/BANCO?sslmode=require
   - DATABASE_USERNAME = USUARIO
   - DATABASE_PASSWORD = SENHA

As tabelas são criadas sozinhas pelo Flyway na primeira subida.

## 3. API: Render (render.com)

1. New > Blueprint > repositório fluxoapp_API (usa o render.yaml). Plano Free.
2. Escolha uma região próxima à do Neon.
3. Preencha:
   - DATABASE_URL, DATABASE_USERNAME, DATABASE_PASSWORD (passo 2)
   - ALLOWED_EMAILS = seu e-mail (separe vários por vírgula)
   - CORS_ALLOWED_ORIGINS = https://provisorio.invalid (será trocado no passo 5)
   - JWT_SECRET é gerado pelo Render.
4. Ao terminar, abra https://SUA-API.onrender.com/actuator/health e espere "UP".

## 4. Web: Vercel (vercel.com)

1. Add New > Project > repositório fluxoapp. Framework Preset: Other.
2. Em Environment Variables:
   EXPO_PUBLIC_API_URL = https://SUA-API.onrender.com
3. Deploy. O vercel.json já define o comando de build e a pasta de saída.

Se mudar essa variável depois, é preciso fazer um novo deploy.

## 5. Ligar os dois

No Render, troque CORS_ALLOWED_ORIGINS pela URL de produção da Vercel,
sem barra no final (ex.: https://fluxoapp.vercel.app), e salve.

Abra a URL, crie sua conta com o e-mail liberado e use.
No celular, "Adicionar à tela de início" cria um atalho.

## Limites conhecidos

- A API dorme após 15 minutos parada. A primeira chamada pode levar mais de
  1 minuto; se der erro de conexão, tente de novo.
- O Render gratuito bloqueia as portas SMTP 25, 465 e 587. Sem SMTP, o código de
  "Esqueci minha senha" aparece nos logs do Render.
- O login expira em 24 horas.
- Na web, a foto do comprovante some ao recarregar a página.
- Na web, o local é salvo só com coordenadas, sem o nome da rua.
- Não há limite de tentativas de login: use uma senha longa e única.
- Os planos gratuitos podem mudar; faça backup do banco de vez em quando (pg_dump).
