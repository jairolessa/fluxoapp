export const TERMS_VERSION = '2026-11';
export const TERMS_UPDATED_AT = '25 de novembro de 2026';
export const LEGAL_CONTACT_EMAIL = '[E-MAIL DE CONTATO]';

export type LegalSection = { title: string; paragraphs: string[] };

export const LEGAL_SECTIONS: readonly LegalSection[] = [
  {
    title: '1. Quem somos',
    paragraphs: [
      'O Fluxo é um aplicativo de saúde financeira pessoal, desenvolvido por Jairo Rafael de Carvalho Lessa, que é o controlador dos seus dados pessoais nos termos da Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).',
      `Contato para assuntos de privacidade: ${LEGAL_CONTACT_EMAIL}.`,
    ],
  },
  {
    title: '2. Quais dados coletamos',
    paragraphs: [
      'Cadastro: nome completo, e-mail e senha. A senha é guardada apenas de forma criptografada e irreversível (hash); nem nós conseguimos ler a sua senha.',
      'Perfil: o nome pelo qual você prefere ser chamado e o fuso horário.',
      'Uso do app: as movimentações que você registra (tipo, categoria, descrição, valor e data) e os limites de orçamento que você define.',
      'Localização: somente quando você escolhe anexar o local a uma movimentação. Não coletamos localização em segundo plano.',
      'Registro do aceite: a versão destes termos e a data e hora em que você os aceitou.',
      'Não coletamos CPF, dados de cartões, senhas de bancos nem a sua lista de contatos.',
    ],
  },
  {
    title: '3. Para que usamos seus dados',
    paragraphs: [
      'Usamos os dados para criar e manter a sua conta, mostrar seu extrato e seu orçamento, calcular indicadores financeiros e permitir a recuperação de senha por e-mail.',
      'A base legal é a execução do contrato de uso do aplicativo (LGPD, art. 7º, V). A localização é opcional e depende do seu consentimento (art. 7º, I), que você pode retirar a qualquer momento deixando de anexá-la.',
      'Não vendemos seus dados e não os usamos para publicidade.',
    ],
  },
  {
    title: '4. Onde seus dados ficam guardados',
    paragraphs: [
      'Banco de dados: PostgreSQL gerenciado pela Neon, em servidores localizados em São Paulo, Brasil.',
      'Servidor da aplicação: hospedado na Render, em servidores localizados fora do Brasil. Por isso, seus dados são processados em outro país (transferência internacional, LGPD, art. 33), por um provedor que mantém medidas de segurança compatíveis.',
      'Todo o tráfego entre o aplicativo e o servidor usa conexão criptografada (HTTPS).',
      'No seu aparelho ficam a chave de acesso da sua sessão, guardada em armazenamento seguro do sistema, e a foto de comprovante, caso você anexe uma. A foto de comprovante não é enviada ao servidor.',
      'Registros técnicos de funcionamento do servidor (logs) podem conter informações como o e-mail usado em uma solicitação, e são mantidos por tempo limitado.',
    ],
  },
  {
    title: '5. Com quem compartilhamos',
    paragraphs: [
      'Compartilhamos dados apenas com os provedores de infraestrutura necessários para o app funcionar (Neon e Render) e com autoridades, quando houver obrigação legal ou ordem judicial.',
    ],
  },
  {
    title: '6. Por quanto tempo guardamos',
    paragraphs: [
      'Mantemos seus dados enquanto a sua conta existir.',
      'Ao excluir a conta, apagamos de forma definitiva o seu cadastro, as suas movimentações e o seu orçamento. Cópias de segurança mantidas pelo provedor do banco de dados expiram automaticamente em curto prazo.',
    ],
  },
  {
    title: '7. Seus direitos',
    paragraphs: [
      'Conforme o art. 18 da LGPD, você pode solicitar: confirmação de que tratamos seus dados, acesso, correção, anonimização ou eliminação, portabilidade, informação sobre com quem compartilhamos e a revogação do consentimento.',
      'Você pode excluir a sua conta e todos os seus dados a qualquer momento em Perfil, Excluir minha conta. Você também pode alterar o seu nome de exibição no próprio app.',
      `Para os demais direitos, escreva para ${LEGAL_CONTACT_EMAIL}. Responderemos em até 15 dias.`,
    ],
  },
  {
    title: '8. Segurança',
    paragraphs: [
      'Adotamos medidas como criptografia da senha, conexão segura e acesso restrito aos dados. Nenhum sistema é totalmente imune a falhas; se ocorrer um incidente que possa causar risco relevante a você, avisaremos você e a Autoridade Nacional de Proteção de Dados (ANPD), como a lei exige.',
      'Mantenha sua senha em sigilo e use uma senha que você não utiliza em outros serviços.',
    ],
  },
  {
    title: '9. Termos de uso',
    paragraphs: [
      'O Fluxo é uma ferramenta de organização e acompanhamento financeiro. As informações exibidas têm caráter informativo e não substituem aconselhamento financeiro, contábil ou jurídico.',
      'Você é responsável pela veracidade das informações que registra e pela guarda da sua senha. É proibido usar o app para fins ilegais ou tentar acessar dados de outros usuários.',
      'O aplicativo está em desenvolvimento e é fornecido no estado em que se encontra, podendo ficar indisponível ou mudar sem aviso.',
      'O app é destinado a maiores de 18 anos.',
    ],
  },
  {
    title: '10. Alterações',
    paragraphs: [
      'Podemos atualizar estes termos. Quando a mudança for relevante, a versão muda e pedimos um novo aceite. A versão atual é a de ' + TERMS_UPDATED_AT + '.',
      'Fica eleito o foro da comarca de Maceió, Alagoas, para resolver questões relacionadas a estes termos, ressalvados os direitos do consumidor previstos em lei.',
    ],
  },
];
