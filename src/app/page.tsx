'use client';

import SimpleSquare from '@/components/simple-square';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { createClient } from '@/lib/supabase/client';
import { Settings } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface FoodLocation {
	id: string;
	name: string;
	description: string;
	address: string;
	cuisine_type: string;
	rating: number;
}

export default function HomePage() {
	const [locations, setLocations] = useState<FoodLocation[]>([]);
	const [selectedLocation, setSelectedLocation] = useState<FoodLocation | null>(null);
	const { toast } = useToast();
	const supabase = createClient();
	const router = useRouter();

	// Load locations on mount
	useEffect(() => {
		loadLocations();
	}, []);

	const loadLocations = async () => {
		try {
			const { data, error } = await supabase
				.from('food_locations')
				.select('*')
				.order('created_at', { ascending: false });

			if (error) throw error;
			setLocations(data || []);
		} catch (error) {
			console.error('Error loading locations:', error);
			toast({
				title: 'Erro',
				description: 'Não foi possível carregar os locais.',
				variant: 'destructive',
			});
		}
	};

	const handleLocationSelect = (location: { id: string; name: string }) => {
		const fullLocation = locations.find((loc) => loc.id === location.id);
		if (fullLocation) {
			setSelectedLocation(fullLocation);
		}
	};

	return (
		<div className='bg-background flex min-h-screen flex-col'>
			{/* Main Content */}

			<main className='flex flex-1 flex-col items-center justify-center px-4'>
				{/* Square Section */}
				<div className='mb-8 text-center'>
					<h1 className='text-foreground mb-8 text-2xl font-bold'>Onde Comer?</h1>
					<div className='bg-card border-border/40 rounded-lg border p-8 shadow-sm'>
						<SimpleSquare locations={locations} onLocationSelect={handleLocationSelect} />
					</div>
					{selectedLocation && (
						<div className='bg-accent/10 border-accent/20 mt-6 rounded-lg border p-4'>
							<p className='text-muted-foreground mb-1 text-sm'>Local selecionado:</p>
							<p className='text-accent text-lg font-semibold'>{selectedLocation.name}</p>
							<p className='text-muted-foreground text-sm'>{selectedLocation.description}</p>
						</div>
					)}
					{locations.length === 0 && (
						<div className='bg-muted/50 mt-6 rounded-lg p-4'>
							<p className='text-muted-foreground'>Adicione alguns locais para começar a sortear!</p>
						</div>
					)}
				</div>
			</main>

			<Button
				onClick={() => router.push('/locations')}
				className='fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg'
				size='icon'
			>
				<Settings className='h-6 w-6' />
			</Button>
		</div>
	);
}
