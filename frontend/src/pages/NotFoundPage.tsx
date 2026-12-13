import { Link } from 'react-router-dom';
import { Button, Card } from '../components/ui';
export function NotFoundPage() { return <div className="grid min-h-[60vh] place-items-center"><Card className="max-w-md text-center"><p className="text-6xl font-black text-amber-400">404</p><h1 className="mt-4 text-2xl font-black text-amber-50">This moment got away</h1><p className="mt-2 text-stone-400">The page you’re looking for doesn’t exist.</p><Link className="mt-6 inline-block" to="/events"><Button>Back to discovery</Button></Link></Card></div>; }
