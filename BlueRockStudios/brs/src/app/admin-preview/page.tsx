import { getShop } from '../../lib/store';
import { Simulator } from '../../components/storefront/Simulator';
export default async function Preview() { return <Simulator {...await getShop()} />; }
