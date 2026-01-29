import app from './app';
import { PORT } from './config';

app.listen(PORT, () => {
  console.log(`eKYC API running on port ${PORT}`);
});
