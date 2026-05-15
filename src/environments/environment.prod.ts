export const environment = {
  production: true,
  api: {
    baseUrl: 'https://dummyjson.com',
    endpoints: {
      auth: {
        login: '/user/login'
      },
      users: {
        list: '/users',
        search: '/users/search',
        filter: '/users/filter',
        details: '/users'
      }
    }
  }
};
