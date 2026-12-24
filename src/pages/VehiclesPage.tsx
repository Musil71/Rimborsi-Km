import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CarFront, CreditCard as Edit, Trash2, Search, Power, History } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { useAppContext } from '../context/AppContext';
import { Vehicle } from '../types';

const VehiclesPage: React.FC = () => {
  const { state, deleteVehicle, setVehicleActive, getPerson } = useAppContext();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!vehicleToDelete) return;
    setDeleteError(null);
    try {
      await deleteVehicle(vehicleToDelete.id);
      setVehicleToDelete(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Errore durante l\'eliminazione');
    }
  };

  const handleToggleActive = async (vehicle: Vehicle) => {
    try {
      await setVehicleActive(vehicle.id, !vehicle.isActive);
    } catch (err) {
      console.error('Error updating vehicle status:', err);
    }
  };

  const filteredVehicles = state.vehicles.filter((vehicle) => {
    const person = getPerson(vehicle.personId);
    const searchTermLower = searchTerm.toLowerCase();

    return (
      vehicle.make.toLowerCase().includes(searchTermLower) ||
      vehicle.model.toLowerCase().includes(searchTermLower) ||
      vehicle.plate.toLowerCase().includes(searchTermLower) ||
      (person && `${person.name} ${person.surname}`.toLowerCase().includes(searchTermLower))
    );
  });

  const columns = [
    {
      key: 'owner',
      header: 'Proprietario',
      render: (vehicle: Vehicle) => {
        const person = getPerson(vehicle.personId);
        return person ? (
          <span className="font-medium text-gray-900">
            {person.name} {person.surname}
          </span>
        ) : (
          <span className="text-red-500">Proprietario non trovato</span>
        );
      },
    },
    {
      key: 'vehicle',
      header: 'Veicolo',
      render: (vehicle: Vehicle) => (
        <span>
          {vehicle.make} {vehicle.model}
        </span>
      ),
    },
    {
      key: 'plate',
      header: 'Targa',
      render: (vehicle: Vehicle) => (
        <span className="inline-flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {vehicle.plate}
          </span>
          {!vehicle.isActive && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-600">
              Non attiva
            </span>
          )}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Azioni',
      className: 'text-right w-56',
      render: (vehicle: Vehicle) => (
        <div className="flex flex-col items-stretch space-y-2">
          <div className="flex gap-2">
            <Button
              variant="info"
              size="sm"
              icon={<Edit size={16} />}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/veicoli/${vehicle.id}`);
              }}
              className="flex-1"
            >
              Modifica
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<History size={16} />}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/veicoli/${vehicle.id}/storico`);
              }}
              className="flex-1"
              title="Storico trasferte e tariffe"
            >
              Storico
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={<Power size={16} />}
              onClick={(e) => {
                e.stopPropagation();
                handleToggleActive(vehicle);
              }}
              className="flex-1"
              title={vehicle.isActive ? 'Disattiva: resta lo storico, non selezionabile per nuove trasferte' : 'Riattiva'}
            >
              {vehicle.isActive ? 'Disattiva' : 'Riattiva'}
            </Button>
            {!vehicle.isActive && (
              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 size={16} />}
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteError(null);
                  setVehicleToDelete(vehicle);
                }}
                className="flex-1"
              >
                Elimina
              </Button>
            )}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Gestione Veicoli</h1>
        <Link to="/veicoli/nuovo">
          <Button variant="primary" icon={<CarFront size={18} />}>
            Aggiungi Veicolo
          </Button>
        </Link>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        Per cambiare macchina a una persona usa <strong>Disattiva</strong> sul vecchio veicolo e aggiungi il nuovo:
        lo storico delle trasferte e le tariffe dei mesi passati restano conservati.
      </div>

      <Card>
        <div className="mb-4 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Cerca per marca, modello, targa o proprietario..."
            className="pl-10 shadow-sm focus:ring-teal-500 focus:border-teal-500 block w-full sm:text-sm border-gray-300 rounded-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Table
          columns={columns}
          data={filteredVehicles}
          keyExtractor={(vehicle) => vehicle.id}
          onRowClick={(vehicle) => navigate(`/veicoli/${vehicle.id}`)}
          emptyMessage={
            searchTerm
              ? "Nessun veicolo trovato con questi criteri di ricerca"
              : "Nessun veicolo aggiunto. Clicca su 'Aggiungi Veicolo' per iniziare."
          }
        />
      </Card>

      {vehicleToDelete && (
        <Modal title="Conferma eliminazione" onClose={() => { setVehicleToDelete(null); setDeleteError(null); }}>
          <div className="text-sm text-gray-600 space-y-3">
            <p>
              Stai eliminando il veicolo <strong>{vehicleToDelete.make} {vehicleToDelete.model}</strong> con targa <strong>{vehicleToDelete.plate}</strong>.
            </p>
            <p>Le tariffe chilometriche mensili collegate a questo veicolo verranno eliminate in modo definitivo.</p>
            <p className="text-gray-500">Se vuoi solo non usarlo più, usa "Disattiva": lo storico resta intatto.</p>
            {deleteError && (
              <div className="bg-red-50 border-l-4 border-red-400 p-3 text-red-700">{deleteError}</div>
            )}
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => { setVehicleToDelete(null); setDeleteError(null); }}>
              Annulla
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Elimina definitivamente
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default VehiclesPage;
