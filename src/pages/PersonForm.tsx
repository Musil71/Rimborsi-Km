import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Plus, CreditCard as Edit, Trash2, Car, Power } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { Person, Role, Vehicle } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface PersonFormData {
  name: string;
  surname: string;
  isDocente: boolean;
  isAmministratore: boolean;
  isDipendente: boolean;
}

interface VehicleFormData {
  make: string;
  model: string;
  plate: string;
}

interface PersonFormErrors {
  name?: string;
  surname?: string;
  roles?: string;
}

interface VehicleFormErrors {
  make?: string;
  model?: string;
  plate?: string;
}

const PersonForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, addPerson, updatePerson, addVehicle, updateVehicle, deleteVehicle, setVehicleActive, getVehiclesForPerson } = useAppContext();
  const { showToast } = useToast();

  const isEditing = !!id;
  const person = isEditing ? state.people.find((p) => p.id === id) : null;
  const personVehicles = isEditing ? getVehiclesForPerson(id!, true) : [];

  const [personFormData, setPersonFormData] = useState<PersonFormData>({
    name: '',
    surname: '',
    isDocente: false,
    isAmministratore: false,
    isDipendente: false,
  });

  const [vehicleFormData, setVehicleFormData] = useState<VehicleFormData>({
    make: '',
    model: '',
    plate: '',
  });

  const [personErrors, setPersonErrors] = useState<PersonFormErrors>({});
  const [vehicleErrors, setVehicleErrors] = useState<VehicleFormErrors>({});
  const [isAddingVehicle, setIsAddingVehicle] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);

  useEffect(() => {
    if (person) {
      setPersonFormData({
        name: person.name,
        surname: person.surname,
        isDocente: person.isDocente,
        isAmministratore: person.isAmministratore,
        isDipendente: person.isDipendente,
      });
    }
  }, [person]);

  const validatePersonForm = (): boolean => {
    const newErrors: PersonFormErrors = {};

    if (!personFormData.name.trim()) {
      newErrors.name = 'Il nome è obbligatorio';
    }

    if (!personFormData.surname.trim()) {
      newErrors.surname = 'Il cognome è obbligatorio';
    }

    if (!personFormData.isDocente && !personFormData.isAmministratore && !personFormData.isDipendente) {
      newErrors.roles = 'Seleziona almeno un ruolo';
    }

    setPersonErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateVehicleForm = (): boolean => {
    const newErrors: VehicleFormErrors = {};

    if (!vehicleFormData.make.trim()) {
      newErrors.make = 'La marca è obbligatoria';
    }

    if (!vehicleFormData.model.trim()) {
      newErrors.model = 'Il modello è obbligatorio';
    }

    if (!vehicleFormData.plate.trim()) {
      newErrors.plate = 'La targa è obbligatoria';
    } else {
      // Check if plate already exists for other vehicles
      const existingVehicle = state.vehicles.find(v => 
        v.plate.toLowerCase() === vehicleFormData.plate.toLowerCase() && 
        v.id !== editingVehicleId
      );
      if (existingVehicle) {
        newErrors.plate = 'Questa targa è già registrata per un altro veicolo';
      }
    }

    setVehicleErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePersonChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setPersonFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleVehicleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setVehicleFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePersonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validatePersonForm()) {
      return;
    }

    const personData = {
      name: personFormData.name,
      surname: personFormData.surname,
      isDocente: personFormData.isDocente,
      isAmministratore: personFormData.isAmministratore,
      isDipendente: personFormData.isDipendente,
    };

    try {
      if (isEditing && person) {
        await updatePerson({
          id: person.id,
          ...personData,
        });
        showToast('Persona aggiornata con successo', 'success');
      } else {
        await addPerson(personData);
        showToast('Persona aggiunta con successo', 'success');
        navigate('/persone');
      }
    } catch (error) {
      console.error('Errore durante il salvataggio della persona:', error);
      showToast('Errore durante il salvataggio della persona', 'error');
    }
  };

  const handleAddVehicle = () => {
    setIsAddingVehicle(true);
    setEditingVehicleId(null);
    setVehicleFormData({
      make: '',
      model: '',
      plate: '',
    });
    setVehicleErrors({});
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setIsAddingVehicle(true);
    setEditingVehicleId(vehicle.id);
    setVehicleFormData({
      make: vehicle.make,
      model: vehicle.model,
      plate: vehicle.plate,
    });
    setVehicleErrors({});
  };

  const handleVehicleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateVehicleForm()) {
      return;
    }

    if (!person && !isEditing) {
      showToast('Salva prima la persona per aggiungere un veicolo', 'error');
      return;
    }

    const existingVehicle = editingVehicleId ? state.vehicles.find(v => v.id === editingVehicleId) : null;
    const vehicleData = {
      personId: person?.id || '',
      make: vehicleFormData.make,
      model: vehicleFormData.model,
      plate: vehicleFormData.plate,
      reimbursementRate: existingVehicle?.reimbursementRate ?? 0,
      isActive: existingVehicle?.isActive ?? true,
    };

    try {
      if (editingVehicleId) {
        await updateVehicle({
          id: editingVehicleId,
          ...vehicleData,
        });
        showToast('Veicolo aggiornato con successo', 'success');
      } else {
        await addVehicle(vehicleData);
        showToast('Veicolo aggiunto con successo', 'success');
      }

      setIsAddingVehicle(false);
      setEditingVehicleId(null);
      setVehicleFormData({
        make: '',
        model: '',
        plate: '',
      });
    } catch (error) {
      console.error('Errore durante il salvataggio del veicolo:', error);
      showToast('Errore durante il salvataggio del veicolo', 'error');
    }
  };

  const handleDeleteVehicle = async (vehicleId: string) => {
    if (window.confirm('Sei sicuro di voler eliminare questo veicolo? Puoi eliminarlo solo se non ha trasferte collegate: altrimenti usa "Disattiva".')) {
      try {
        await deleteVehicle(vehicleId);
        showToast('Veicolo eliminato con successo', 'success');
      } catch (error) {
        console.error('Errore durante l\'eliminazione del veicolo:', error);
        showToast(error instanceof Error ? error.message : 'Errore durante l\'eliminazione del veicolo', 'error');
      }
    }
  };

  const handleToggleVehicleActive = async (vehicle: Vehicle) => {
    try {
      await setVehicleActive(vehicle.id, !vehicle.isActive);
      showToast(vehicle.isActive ? 'Veicolo disattivato: lo storico resta conservato' : 'Veicolo riattivato', 'success');
    } catch (error) {
      console.error('Errore durante l\'aggiornamento del veicolo:', error);
      showToast('Errore durante l\'aggiornamento del veicolo', 'error');
    }
  };

  const handleCancelVehicle = () => {
    setIsAddingVehicle(false);
    setEditingVehicleId(null);
    setVehicleFormData({
      make: '',
      model: '',
      plate: '',
    });
    setVehicleErrors({});
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <Button
          variant="secondary"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate('/persone')}
        >
          Torna all'elenco
        </Button>
        <h1 className="text-2xl font-bold text-gray-800">
          {isEditing ? 'Modifica Persona' : 'Aggiungi Persona'}
        </h1>
      </div>

      {/* Person Form */}
      <Card title="Informazioni Personali">
        <form onSubmit={handlePersonSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              id="name"
              name="name"
              label="Nome"
              value={personFormData.name}
              onChange={handlePersonChange}
              error={personErrors.name}
              required
            />

            <Input
              id="surname"
              name="surname"
              label="Cognome"
              value={personFormData.surname}
              onChange={handlePersonChange}
              error={personErrors.surname}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ruoli <span className="text-red-500">*</span>
            </label>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isDocente"
                  checked={personFormData.isDocente}
                  onChange={handlePersonChange}
                  className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Docente</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isAmministratore"
                  checked={personFormData.isAmministratore}
                  onChange={handlePersonChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Amministratore</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isDipendente"
                  checked={personFormData.isDipendente}
                  onChange={handlePersonChange}
                  className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Dipendente</span>
              </label>
            </div>
            {personErrors.roles && (
              <p className="mt-2 text-sm text-red-600">{personErrors.roles}</p>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              icon={<Save size={18} />}
            >
              {isEditing ? 'Salva Modifiche' : 'Aggiungi Persona'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Vehicle Management Section - Only show for existing persons */}
      {isEditing && person && (
        <Card>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Car className="h-5 w-5 text-teal-600" />
              <h2 className="text-lg font-medium text-gray-900">
                Veicoli di {person.name} {person.surname}
              </h2>
            </div>
            {!isAddingVehicle && (
              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={16} />}
                onClick={handleAddVehicle}
              >
                Aggiungi Veicolo
              </Button>
            )}
          </div>

          {/* Add/Edit Vehicle Form */}
          {isAddingVehicle && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h3 className="text-md font-medium text-blue-900 mb-4">
                {editingVehicleId ? 'Modifica Veicolo' : 'Nuovo Veicolo'}
              </h3>
              <form onSubmit={handleVehicleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    id="make"
                    name="make"
                    label="Marca"
                    value={vehicleFormData.make}
                    onChange={handleVehicleChange}
                    error={vehicleErrors.make}
                    required
                  />

                  <Input
                    id="model"
                    name="model"
                    label="Modello"
                    value={vehicleFormData.model}
                    onChange={handleVehicleChange}
                    error={vehicleErrors.model}
                    required
                  />
                </div>

                <Input
                  id="plate"
                  name="plate"
                  label="Targa"
                  value={vehicleFormData.plate}
                  onChange={handleVehicleChange}
                  error={vehicleErrors.plate}
                  required
                />

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleCancelVehicle}
                  >
                    Annulla
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    icon={<Save size={18} />}
                  >
                    {editingVehicleId ? 'Salva Modifiche' : 'Aggiungi Veicolo'}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Vehicle List */}
          <div className="space-y-3">
            {personVehicles.length > 0 ? (
              personVehicles.map((vehicle) => (
                <div
                  key={vehicle.id}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-grow">
                      <div className="flex items-center space-x-3">
                        <Car className="h-5 w-5 text-gray-400" />
                        <div>
                          <h3 className="text-md font-medium text-gray-900">
                            {vehicle.make} {vehicle.model}
                            {!vehicle.isActive && (
                              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-600 align-middle">
                                Non attiva
                              </span>
                            )}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              {vehicle.plate}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="info"
                        size="sm"
                        icon={<Edit size={14} />}
                        onClick={() => handleEditVehicle(vehicle)}
                        disabled={isAddingVehicle}
                      >
                        Modifica
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<Power size={14} />}
                        onClick={() => handleToggleVehicleActive(vehicle)}
                        disabled={isAddingVehicle}
                        title={vehicle.isActive ? 'Disattiva: resta lo storico, non selezionabile per nuove trasferte' : 'Riattiva'}
                      >
                        {vehicle.isActive ? 'Disattiva' : 'Riattiva'}
                      </Button>
                      {!vehicle.isActive && (
                        <Button
                          variant="danger"
                          size="sm"
                          icon={<Trash2 size={14} />}
                          onClick={() => handleDeleteVehicle(vehicle.id)}
                          disabled={isAddingVehicle}
                        >
                          Elimina
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nessun veicolo registrato</h3>
                <p className="text-gray-600 mb-4">
                  Aggiungi un veicolo per {person.name} {person.surname} per iniziare a tracciare i rimborsi chilometrici.
                </p>
                {!isAddingVehicle && (
                  <Button
                    variant="primary"
                    icon={<Plus size={18} />}
                    onClick={handleAddVehicle}
                  >
                    Aggiungi Primo Veicolo
                  </Button>
                )}
              </div>
            )}
          </div>

          {personVehicles.length > 0 && (
            <div className="mt-4 p-3 bg-teal-50 border border-teal-200 rounded-md">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <Car className="h-5 w-5 text-teal-500" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-teal-800">
                    Gestione Semplificata
                  </h3>
                  <p className="text-sm text-teal-700 mt-1">
                    Ora quando crei un nuovo tragitto, il veicolo di {person.name} verrà selezionato automaticamente.
                    Questo semplifica il processo e riduce gli errori di inserimento.
                  </p>
                </div>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Info for new persons */}
      {!isEditing && (
        <Card>
          <div className="text-center py-6">
            <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Gestione Veicoli</h3>
            <p className="text-gray-600">
              Dopo aver salvato la persona, potrai aggiungere e gestire i suoi veicoli direttamente da questa pagina.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default PersonForm;