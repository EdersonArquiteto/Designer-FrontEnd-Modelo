export const environment = {
  production: true,
  // API principal da aplicação
  apiUrl: 'http://localhost:5104/api',

  // API específica de autenticação (ajuste se for diferente)
  // Se o auth estiver na mesma API, você pode usar `${apiUrl}/auth`
  authApiUrl: 'http://localhost:5104/api/Auth',

  // Nome do app (já existia)
  appName: 'DS Enterprise',

 assets: {
    logo: 'assets/logo-theone.png',
    illustration: 'assets/logo/medflow.png',
  },

   company: {
    websiteUrl: 'https://theonesoftware.com.br/',
  },
};
