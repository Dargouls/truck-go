'use client';

import LocationForm from '@/components/location-form';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Edit, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface FoodLocation {
	id: string;
	name: string;
	cuisine_type: string;
	rating: number;
}

export default function LocationsPage() {
	const [locations, setLocations] = useState<FoodLocation[]>([]);
	const [isFormOpen, setIsFormOpen] = useState(false);
	const [editingLocation, setEditingLocation] = useState<FoodLocation | null>(null);
	const [isLoading, setIsLoading] = useState(false);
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

	const handleAddLocation = async (locationData: Omit<FoodLocation, 'id'>) => {
		setIsLoading(true);
		try {
			const { data, error } = await supabase.from('food_locations').insert([locationData]).select().single();

			if (error) throw error;

			setLocations([data, ...locations]);
			setIsFormOpen(false);
			toast({
				title: 'Sucesso',
				description: 'Local adicionado com sucesso!',
			});
		} catch (error) {
			console.error('Error adding location:', error);
			toast({
				title: 'Erro',
				description: 'Não foi possível adicionar o local.',
				variant: 'destructive',
			});
		} finally {
			setIsLoading(false);
		}
	};

	const handleEditLocation = async (locationData: Omit<FoodLocation, 'id'>) => {
		if (!editingLocation) return;

		setIsLoading(true);
		try {
			const { data, error } = await supabase
				.from('food_locations')
				.update(locationData)
				.eq('id', editingLocation.id)
				.select()
				.single();

			if (error) throw error;

			setLocations(locations.map((loc) => (loc.id === editingLocation.id ? data : loc)));
			setEditingLocation(null);
			setIsFormOpen(false);
			toast({
				title: 'Sucesso',
				description: 'Local atualizado com sucesso!',
			});
		} catch (error) {
			console.error('Error updating location:', error);
			toast({
				title: 'Erro',
				description: 'Não foi possível atualizar o local.',
				variant: 'destructive',
			});
		} finally {
			setIsLoading(false);
		}
	};

	const handleDeleteLocation = async (id: string) => {
		try {
			const { error } = await supabase.from('food_locations').delete().eq('id', id);

			if (error) throw error;

			setLocations(locations.filter((loc) => loc.id !== id));
			toast({
				title: 'Sucesso',
				description: 'Local removido com sucesso!',
			});
		} catch (error) {
			console.error('Error deleting location:', error);
			toast({
				title: 'Erro',
				description: 'Não foi possível remover o local.',
				variant: 'destructive',
			});
		}
	};

	const openAddForm = () => {
		setEditingLocation(null);
		setIsFormOpen(true);
	};

	const openEditForm = (location: FoodLocation) => {
		setEditingLocation(location);
		setIsFormOpen(true);
	};

	const closeForm = () => {
		setIsFormOpen(false);
		setEditingLocation(null);
	};

	return (
		<div className='bg-background min-h-screen'>
			{/* Header */}
			<header className='border-border/40 bg-background/95 supports-[backdrop-filter]:bg-background/60 border-b backdrop-blur'>
				<div className='container mx-auto flex items-center gap-4 px-4 py-4'>
					<Button variant='ghost' size='icon' onClick={() => router.back()}>
						<ArrowLeft className='h-5 w-5' />
					</Button>
					<h1 className='text-xl font-semibold'>Gerenciar Locais</h1>
				</div>
			</header>

			{/* Main Content */}
			<main className='container mx-auto px-4 py-6'>
				{/* Locations List */}
				<div className='space-y-4'>
					{locations.length === 0 ? (
						<div className='text-muted-foreground py-12 text-center'>
							<p className='mb-2 text-lg'>Nenhum local cadastrado ainda.</p>
							<p className='text-sm'>Adicione o primeiro local clicando no botão abaixo!</p>
						</div>
					) : (
						<div className='space-y-3'>
							{locations.map((location) => (
								<div key={location.id} className='bg-card border-border/40 rounded-lg border p-4 shadow-sm'>
									<div className='flex items-start justify-between'>
										<div className='flex-1'>
											<h3 className='text-foreground font-semibold'>{location.name}</h3>
											<div className='text-muted-foreground mt-2 flex items-center gap-4 text-xs'>
												<span>•</span>
												<span>{location.cuisine_type}</span>
												<span>•</span>
												<span>⭐ {location.rating}/5</span>
											</div>
										</div>
										<div className='ml-4 flex gap-2'>
											<Button variant='ghost' size='icon' onClick={() => openEditForm(location)}>
												<Edit className='h-4 w-4' />
											</Button>
											<Button variant='ghost' size='icon' onClick={() => handleDeleteLocation(location.id)}>
												<Trash2 className='h-4 w-4' />
											</Button>
										</div>
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</main>

			{/* Floating Action Button */}
			<Button
				onClick={openAddForm}
				className='fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg'
				size='icon'
			>
				<Plus className='h-6 w-6' />
			</Button>

			{/* Form Dialog */}
			<Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
				<DialogContent className='sm:max-w-md'>
					<DialogHeader>
						<DialogTitle>{editingLocation ? 'Editar Local' : 'Adicionar Local'}</DialogTitle>
					</DialogHeader>
					<LocationForm
						location={editingLocation || undefined}
						onSubmit={editingLocation ? handleEditLocation : handleAddLocation}
						onCancel={closeForm}
						isLoading={isLoading}
					/>
				</DialogContent>
			</Dialog>
		</div>
	);
}
