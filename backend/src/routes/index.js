const {Router} = require('express');
const {z} = require('zod');
const validators = require('../validators');
const {validate, authenticate} = require('../middleware');
const {upload} = require('../middleware/upload');
const users = require('../controllers/users');
const employees = require('../controllers/employees');
const userRouter = Router();
userRouter.post('/signup', validate(validators.signup), users.signup);
userRouter.post('/login', validate(validators.login), users.login);
const employeeRouter = Router();
employeeRouter.use(authenticate);
// Search must be registered before /employees/:eid so "search" is not treated as an ID.
employeeRouter.get('/employees/search', validate(validators.search, 'query'), employees.search);
employeeRouter.route('/employees')
  .get(validate(z.object({}).strict(), 'query'), employees.list)
  .post(upload, validate(validators.employee), employees.create)
  .delete(validate(z.object({eid: validators.id}).strict(), 'query'), employees.remove);
employeeRouter.route('/employees/:eid')
  .get(employees.get)
  .put(upload, validate(validators.employee), employees.update);
module.exports = {userRouter, employeeRouter};
