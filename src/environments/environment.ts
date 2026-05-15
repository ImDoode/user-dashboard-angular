export const environment = {
  production: false,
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
