import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  CalendarDays, Users, Stethoscope, Pill, Home, Search, Plus, X,
  Baby, UserRound, AlertTriangle, ChevronLeft, Clock, FileText,
  LogOut, Trash2, Check, ClipboardList, Pencil, Layers, Lock, Inbox, Download, Wallet
} from "lucide-react";
import { supabase } from "./lib/supabase.js";

/* ---------------------------------------------------------
   CLINIC EMR PROTOTYPE
   Single-file demo. Data lives in artifact storage (shared),
   NOT a real database. See the banner in the app for caveats.
--------------------------------------------------------- */

const STORAGE_KEY = "clinic-data";
const CLINIC_KEY = "clinic-info";

const defaultClinicInfo = () => ({
  name: "ALBA-ANICIETE MEDICAL CLINIC",
  address: "2nd floor DG's Building, Don V. Robles, Poblacion 3, Tiaong, Quezon",
  phone: "+639175605585",
});

const emptyData = () => ({
  patients: [],
  appointments: [],
  treatmentPlans: [],
  prescriptions: [],
  certificates: [],
  physicalExams: [],
  labRequests: [],
  payments: [],
  dailyClosings: [],
  auditLog: [],
});

/* ---------------- Common medications (from clinic Rx templates) ---------------- */
const COMMON_MEDS_ADULT = [
  { name: "Cefuroxime 500mg (Eroxmit)", dosage: "500mg, 1 tab", frequency: "AM & PM (2x/day)", duration: "7 days", notes: "Antibiotic — take after meals", indication: "Antibiotic" },
  { name: "Cefpodoxime 200mg (Swich)", dosage: "200mg, 1 tab", frequency: "AM & PM (2x/day)", duration: "7 days", notes: "Antibiotic — take after meals", indication: "Antibiotic" },
  { name: "Cefixime 200mg", dosage: "200mg, 1 tab", frequency: "AM & PM (2x/day)", duration: "7 days", notes: "Antibiotic — take after meals", indication: "Antibiotic" },
  { name: "Azithromycin 500mg (Azmicin)", dosage: "500mg, 1 tab", frequency: "NN, 1x/day", duration: "5 days", notes: "Antibiotic — take after meals", indication: "Antibiotic" },
  { name: "N-Acetylcysteine 600mg (Mucoprime)", dosage: "600mg, 1 tab", frequency: "PM, 1x/day", duration: "7 days", notes: "Pampatunaw ng plema (mucolytic) — before bedtime", indication: "Mucolytic (pampatunaw ng plema)" },
  { name: "Montelukast + Levocetirizine 10mg/5mg", dosage: "1 tab", frequency: "PM, 1x/day", duration: "7 days", notes: "", indication: "For cough, colds, asthma & allergy" },
  { name: "Cetirizine 10mg (Zyrrigin)", dosage: "10mg, 1 tab", frequency: "PM, 1x/day", duration: "7 days", notes: "", indication: "Antihistamine — for colds/allergy" },
  { name: "Salbutamol nebule + 1mL Sodium Chloride", dosage: "1 nebule + 1mL NSS", frequency: "AM, NN & PM (3x/day)", duration: "5 days", notes: "", indication: "Bronchodilator — for difficulty breathing" },
  { name: "Vitamin C + Zinc", dosage: "1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "", indication: "Supplement — for immune support" },
  { name: "Astaxanthin + Multivitamins", dosage: "1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "", indication: "Supplement" },
  { name: "Multivitamins (Globifer)", dosage: "1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "", indication: "Supplement" },
  { name: "Paracetamol 500mg", dosage: "500mg, 1 tab", frequency: "Every 4 hours, PRN", duration: "As needed", notes: "For fever or pain", indication: "For fever or pain" },
  { name: "Oral Rehydration Salt Sachet", dosage: "1 sachet in 1 glass of water", frequency: "AM, NN & PM (3x/day)", duration: "3 days", notes: "", indication: "For dehydration" },
  { name: "Levofloxacin 500mg (Levonol)", dosage: "500mg, 1 tab", frequency: "NN, 1x/day", duration: "7 days", notes: "Antibiotic — take after meals", indication: "Antibiotic" },
  { name: "Prednisone 20mg", dosage: "20mg, 1 tab", frequency: "NN, 1x/day", duration: "5 days", notes: "Anti-inflammatory — after meals", indication: "Anti-inflammatory" },
  { name: "Paracetamol + Phenylpropanolamine + Chlorphenamine (DECON-A)", dosage: "1 tab", frequency: "AM, NN & PM (3x/day)", duration: "5 days", notes: "", indication: "For cough, colds & allergy" },
  { name: "Co-Amoxiclav 625mg (Clovintin)", dosage: "625mg, 1 tab", frequency: "AM & PM (2x/day)", duration: "7 days", notes: "Antibiotic — after meals", indication: "Antibiotic" },
  { name: "Ciprofloxacin 500mg (Ciclodin)", dosage: "500mg, 1 tab", frequency: "AM & PM (2x/day)", duration: "7 days", notes: "Antibiotic — after meals", indication: "Antibiotic" },
  { name: "Pantoprazole + Domperidone (Zole-Done)", dosage: "1 tab", frequency: "AM, 1x/day", duration: "7 days", notes: "For stomach pain, vomiting & dizziness — 30 min before breakfast", indication: "For stomach pain, vomiting & dizziness" },
  { name: "Potassium Citrate 1080mg", dosage: "1080mg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antiurolithic — after meals", indication: "Antiurolithic (for kidney stones)" },
  { name: "Potassium Chloride 750mg", dosage: "750mg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "3 days", notes: "After meals", indication: "Potassium supplement" },
  { name: "Rowatinex Capsule", dosage: "1 cap", frequency: "AM, NN & PM (3x/day)", duration: "30 days", notes: "Pampatunaw ng bato sa daluyan ng ihi (for urinary stones)", indication: "For urinary stones" },
  { name: "Sambong 500mg Capsule", dosage: "500mg, 1 cap", frequency: "AM, NN & PM (3x/day)", duration: "30 days", notes: "Pampatunaw ng bato sa daluyan ng ihi (for urinary stones)", indication: "For urinary stones" },
  { name: "Tramadol 37.5mg + Paracetamol 325mg Tablet (Tramadin Plus)", dosage: "1 tab", frequency: "AM, NN & PM (3x/day)", duration: "As needed", notes: "For pain", indication: "Pain reliever" },
  { name: "Hyoscine N-Butylbromide 10mg", dosage: "10mg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "As needed", notes: "Para sa hilab (for cramps/pain)", indication: "For cramps/pain (para sa hilab)" },
  { name: "Flavos", dosage: "1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Pampatunaw ng bato sa daluyan ng ihi (for urinary stones)", indication: "For urinary stones" },
  { name: "Sodium Chloride Nasal Spray", dosage: "1 spray", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Pampatunaw ng sipon (for colds)", indication: "For colds" },
  { name: "Sinupret", dosage: "1 tab", frequency: "AM, NN & PM (3x/day)", duration: "5 days", notes: "Pampalabas ng sipon (decongestant)", indication: "Decongestant" },
  { name: "Fluticasone Nasal Spray", dosage: "1 spray", frequency: "AM & PM (2x/day)", duration: "2 weeks", notes: "For allergy", indication: "For allergy" },
  { name: "Salmeterol 250mg + Fluticasone 50mg", dosage: "1 puff/dose", frequency: "AM & PM (2x/day)", duration: "2 weeks", notes: "", indication: "For asthma (bronchodilator + steroid)" },
  { name: "Ofloxacin Otic Drops", dosage: "5 drops", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "For affected ear", indication: "Antibiotic — for ear infection" },
  { name: "Docusate Sodium Ear Drops", dosage: "1 drop", frequency: "AM & PM (2x/day)", duration: "5 days", notes: "Pampalambot ng tutule (softens earwax)", indication: "Softens earwax" },
  { name: "Clotrimazole Cream", dosage: "Apply thin layer", frequency: "AM, NN & PM (3x/day)", duration: "2 weeks", notes: "Antifungal — apply on affected area", indication: "Antifungal" },
  { name: "Cloxacillin 500mg", dosage: "500mg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antibiotic", indication: "Antibiotic" },
  { name: "Fluconazole 150mg (Fleozol)", dosage: "150mg, 1 tab", frequency: "NN, 1x/day", duration: "6 weeks", notes: "Antifungal — once a week", indication: "Antifungal" },
  { name: "Clotrimazole Ear Drops (Candiva)", dosage: "4 drops", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antifungal — for affected ear", indication: "Antifungal — for ear" },
  { name: "Clindamycin 300mg (Clindaxin)", dosage: "300mg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antibiotic", indication: "Antibiotic" },
  { name: "Mupirocin Ointment (Bactreat)", dosage: "Apply thin layer", frequency: "AM, NN & PM (3x/day)", duration: "1 week", notes: "Antibiotic ointment — apply on affected area", indication: "Antibiotic ointment" },
  { name: "Tetanus Toxoid Vial", dosage: "1 vial", frequency: "Single dose", duration: "One-time", notes: "Injected on right deltoid area", indication: "Tetanus vaccination" },
  { name: "Tetanus Immunoglobulin 1500 IU", dosage: "1 vial", frequency: "Single dose", duration: "One-time", notes: "Injected on left deltoid area", indication: "Tetanus prophylaxis" },
  { name: "Silver Sulfadiazine Cream", dosage: "Apply thin layer", frequency: "AM, NN & PM (3x/day)", duration: "1 week", notes: "Apply on affected area", indication: "For wound/burn care" },
  { name: "Budesonide nebule", dosage: "1 nebule", frequency: "NN, 1x/day", duration: "5 days", notes: "Pampaluwag ng daluyan ng hangin — for breathing", indication: "For breathing (bronchodilator/steroid)" },
  { name: "Seretide 50mcg/250mcg", dosage: "1 puff/dose", frequency: "AM & PM (2x/day)", duration: "7 days", notes: "", indication: "For asthma (bronchodilator + steroid)" },
  { name: "Montelukast 10mg (Aurohex)", dosage: "10mg, 1 tab", frequency: "PM, 1x/day", duration: "30 days", notes: "For asthma & allergy", indication: "For asthma & allergy" },
  { name: "Lactulose Syrup", dosage: "30mL", frequency: "PM, 1x/day", duration: "As needed", notes: "Stool softener — for constipation", indication: "Stool softener — for constipation" },
  { name: "Bifilac", dosage: "1 sachet/cap", frequency: "NN, 1x/day", duration: "5 days", notes: "Probiotic", indication: "Probiotic" },
  { name: "Pantoprazole 40mg (Pantopraz)", dosage: "40mg, 1 tab", frequency: "AM, 1x/day", duration: "7 days", notes: "For stomach pain, vomiting & dizziness — 30 min before breakfast", indication: "For stomach pain, vomiting & dizziness" },
  { name: "Gut Biota", dosage: "1 sachet/tab", frequency: "NN, 1x/day", duration: "7 days", notes: "Probiotic", indication: "Probiotic" },
  { name: "Omeprazole 40mg (Mepracid)", dosage: "40mg, 1 tab", frequency: "AM, 1x/day", duration: "7 days", notes: "For stomach pain, vomiting & dizziness — 30 min before breakfast", indication: "For stomach pain, vomiting & dizziness" },
  { name: "Omeprazole 20mg (Mepracid)", dosage: "20mg, 1 tab", frequency: "AM, 1x/day", duration: "7 days", notes: "For stomach pain, vomiting & dizziness — 30 min before breakfast", indication: "For stomach pain, vomiting & dizziness" },
  { name: "Aciclovir 800mg", dosage: "800mg, 1 tab", frequency: "", duration: "4x a day for 7 days", notes: "Antiviral", indication: "Antiviral" },
  { name: "Gabapentin 300mg", dosage: "1 tab", frequency: "", duration: "Titrate: Day 1 – NN only (1x/day); Day 2 – AM & PM (2x/day); Day 3–6 – AM, NN & PM (3x/day); Day 7–10 – 4x/day", notes: "Para sa nerve pain", indication: "For nerve pain" },
  { name: "Tobramycin Ophthalmic Drops", dosage: "1-2 drops", frequency: "", duration: "Every 4 hours for 7 days", notes: "Antibiotic — for affected eye", indication: "Antibiotic — for eye" },
  { name: "Hypromellose", dosage: "1 drop", frequency: "AM, NN & PM (3x/day)", duration: "As needed", notes: "For dry eyes", indication: "For dry eyes" },
  { name: "HRZE (Fixcom 4)", dosage: "3 tabs", frequency: "NN, 1x/day", duration: "2 months", notes: "Para sa TB — 1 hour before meal", indication: "For tuberculosis" },
  { name: "Vitamin B Complex", dosage: "1 tab", frequency: "NN, 1x/day", duration: "2 months", notes: "Supplement", indication: "Supplement" },
  { name: "Losartan 50mg", dosage: "50mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa hypertension", indication: "For hypertension" },
  { name: "Irbesartan 150mg", dosage: "150mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa hypertension", indication: "For hypertension" },
  { name: "Amlodipine 5mg (Ambloc)", dosage: "5mg, 1 tab", frequency: "PM, 1x/day", duration: "30 days", notes: "Para sa hypertension", indication: "For hypertension" },
  { name: "Amlodipine 10mg (Ambloc)", dosage: "10mg, 1 tab", frequency: "PM, 1x/day", duration: "30 days", notes: "Para sa hypertension", indication: "For hypertension" },
  { name: "Telmisartan 40mg + HCTZ 12.5mg (Telxibloc)", dosage: "1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa hypertension", indication: "For hypertension" },
  { name: "Lercanidipine 10mg (Zanidip)", dosage: "10mg, 1 tab", frequency: "PM, 1x/day", duration: "30 days", notes: "Para sa hypertension", indication: "For hypertension" },
  { name: "Atorvastatin 10mg", dosage: "10mg, 1 tab", frequency: "PM, 1x/day", duration: "30 days", notes: "Para sa cholesterol", indication: "For cholesterol" },
  { name: "Atorvastatin 20mg", dosage: "20mg, 1 tab", frequency: "PM, 1x/day", duration: "30 days", notes: "Para sa cholesterol", indication: "For cholesterol" },
  { name: "Captopril 25mg", dosage: "25mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa hypertension", indication: "For hypertension" },
  { name: "Rosuvastatin 10mg (Rosusta)", dosage: "10mg, 1 tab", frequency: "PM, 1x/day", duration: "30 days", notes: "Para sa cholesterol", indication: "For cholesterol" },
  { name: "Fenofibrate 160mg (Lipiduce)", dosage: "160mg, 1 tab", frequency: "PM, 1x/day", duration: "30 days", notes: "Para sa triglycerides", indication: "For triglycerides" },
  { name: "Clonidine 75mcg", dosage: "1 tab", frequency: "", duration: "As needed", notes: "Para sa hypertension — 1 tablet under the tongue", indication: "For hypertension" },
  { name: "Metformin 500mg", dosage: "500mg, 1 tab", frequency: "AM & PM (2x/day)", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Gliclazide 30mg", dosage: "30mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Gliclazide 80mg", dosage: "80mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Sitagliptin 100mg (Sitplixin)", dosage: "100mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Sitagliptin 50mg + Metformin 1g (Torsit M)", dosage: "1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Glimeperide 1mg", dosage: "1mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Glimeperide 2mg", dosage: "2mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Glimeperide 3mg", dosage: "3mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Glimeperide 4mg", dosage: "4mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Empagliflozin 10mg", dosage: "10mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Empagliflozin 25mg", dosage: "25mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Dapagliflozin 10mg (Cardiogly)", dosage: "10mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa diabetes", indication: "For diabetes" },
  { name: "Clopidogrel 75mg", dosage: "75mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Pampalabnaw ng dugo (blood thinner)", indication: "Blood thinner" },
  { name: "Aspirin 80mg", dosage: "80mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Pampalabnaw ng dugo (blood thinner)", indication: "Blood thinner" },
  { name: "Atorvastatin 40mg", dosage: "40mg, 1 tab", frequency: "PM, 1x/day", duration: "30 days", notes: "Para sa cholesterol", indication: "For cholesterol" },
  { name: "ISMN 30mg (Ismodin)", dosage: "30mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Para sa kirot ng dibdib (chest pain)", indication: "For chest pain (angina)" },
  { name: "Trimetazidine 35mg", dosage: "35mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Para sa kirot ng dibdib (chest pain)", indication: "For chest pain (angina)" },
  { name: "Citicoline 500mg (Neulon)", dosage: "500mg, 1 tab", frequency: "AM & PM (2x/day)", duration: "30 days", notes: "Para sa stroke", indication: "For stroke" },
  { name: "Levodopa 100mg + Carbidopa 25mg", dosage: "1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "", indication: "For Parkinson's disease" },
  { name: "Apixaban 2.5mg (Apixastal)", dosage: "2.5mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Pampalabnaw ng dugo (blood thinner)", indication: "Blood thinner" },
  { name: "Eperisone 50mg", dosage: "50mg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "5 days", notes: "Muscle relaxant", indication: "Muscle relaxant" },
  { name: "Diclofenac 50mg", dosage: "50mg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "As needed", notes: "Pain reliever", indication: "Pain reliever" },
  { name: "Diclofenac Spray (Acuflam)", dosage: "Apply thin layer", frequency: "AM, NN & PM (3x/day)", duration: "As needed", notes: "For pain", indication: "Pain reliever" },
  { name: "Celecoxib 200mg", dosage: "200mg, 1 tab", frequency: "AM & PM (2x/day)", duration: "As needed", notes: "Pain reliever", indication: "Pain reliever" },
  { name: "Pregabalin 75mg", dosage: "75mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Pain reliever", indication: "For nerve pain" },
  { name: "Genacol Capsule", dosage: "3 caps", frequency: "AM, 1x/day", duration: "30 days", notes: "", indication: "Joint supplement" },
  { name: "Collagen Tablet", dosage: "3 tabs", frequency: "AM & PM (2x/day)", duration: "Daily", notes: "", indication: "Supplement" },
  { name: "Febuxostat 40mg (Febutor)", dosage: "40mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Pampababa ng uric acid", indication: "For uric acid" },
  { name: "Febuxostat 80mg (Febutor)", dosage: "80mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Pampababa ng uric acid", indication: "For uric acid" },
  { name: "Allopurinol 100mg", dosage: "100mg, 1 tab", frequency: "NN, 1x/day", duration: "90 days", notes: "Pampababa ng uric acid", indication: "For uric acid" },
  { name: "Colchicine 500mcg", dosage: "500mcg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "5 days", notes: "Para sa kirot at pampababa ng uric acid", indication: "For gout/uric acid" },
  { name: "Etoricoxib 90mg", dosage: "90mg, 1 tab", frequency: "NN, 1x/day", duration: "As needed", notes: "Pain reliever — after meal", indication: "Pain reliever" },
  { name: "Furosemide 20mg", dosage: "20mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Para sa hypertension, hingal at manas (edema)", indication: "For hypertension/edema" },
  { name: "Furosemide 40mg", dosage: "40mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Para sa hypertension, hingal at manas (edema)", indication: "For hypertension/edema" },
  { name: "Spironolactone 25mg", dosage: "25mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Para sa hypertension, hingal at manas (edema)", indication: "For hypertension/edema" },
  { name: "Spironolactone 50mg", dosage: "50mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Para sa hypertension, hingal at manas (edema)", indication: "For hypertension/edema" },
  { name: "Spironolactone 100mg", dosage: "100mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Para sa hypertension, hingal at manas (edema)", indication: "For hypertension/edema" },
  { name: "Hydrochlorothiazide 12.5mg", dosage: "12.5mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa hypertension, hingal at manas (edema)", indication: "For hypertension/edema" },
  { name: "Hydrochlorothiazide 25mg", dosage: "25mg, 1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa hypertension, hingal at manas (edema)", indication: "For hypertension/edema" },
  { name: "Valsartan 80mg Hydrochlorothiazide 12.5mg (Duoval)", dosage: "1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa hypertension, hingal at manas (edema)", indication: "For hypertension/edema" },
  { name: "Valsartan 160mg Hydrochlorothiazide 12.5mg (Duoval Max)", dosage: "1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "Para sa hypertension, hingal at manas (edema)", indication: "For hypertension/edema" },
  { name: "Metoprolol 50mg", dosage: "50mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "", indication: "For hypertension/heart rate" },
  { name: "Metoprolol 100mg", dosage: "100mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "", indication: "For hypertension/heart rate" },
  { name: "Carvedilol 6.25mg", dosage: "6.25mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "", indication: "For hypertension/heart rate" },
  { name: "Carvedilol 12.5mg", dosage: "12.5mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "", indication: "For hypertension/heart rate" },
  { name: "Propranolol 10mg", dosage: "10mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Para sa hypertension at palpitation", indication: "For hypertension & palpitation" },
  { name: "Propranolol 40mg", dosage: "40mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Para sa hypertension at palpitation", indication: "For hypertension & palpitation" },
  { name: "Nebivolol 5mg", dosage: "5mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Para sa hypertension at palpitation", indication: "For hypertension & palpitation" },
  { name: "Propylthiouracil 50mg", dosage: "50mg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "30 days", notes: "For hyperthyroidism", indication: "For hyperthyroidism" },
  { name: "Methimazole 5mg", dosage: "5mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "For hyperthyroidism", indication: "For hyperthyroidism" },
  { name: "Methimazole 20mg", dosage: "20mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "For hyperthyroidism", indication: "For hyperthyroidism" },
  { name: "Levothyroxine 25mcg / 100mcg", dosage: "1 tab", frequency: "AM, 1x/day", duration: "30 days", notes: "For hypothyroidism — before meal", indication: "For hypothyroidism" },
  { name: "Ketoanalogue (Aminolog)", dosage: "1 tab", frequency: "AM, NN & PM (3x/day)", duration: "30 days", notes: "Pampababa ng Creatinine", indication: "For kidney disease (lowers creatinine)" },
  { name: "Renanon", dosage: "1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Pampababa ng Creatinine", indication: "For kidney disease (lowers creatinine)" },
  { name: "Ursodeoxycholic Acid 300mg (Ursomax)", dosage: "300mg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "30 days", notes: "Pampatunaw ng bato sa apdo at sa fatty liver", indication: "For gallstones & fatty liver" },
  { name: "Vitamin E Ademetionine 500mg", dosage: "500mg, 1 tab", frequency: "AM, 1x/day", duration: "3 months", notes: "", indication: "For liver health" },
  { name: "Ademetionine 500mg", dosage: "500mg, 1 tab", frequency: "AM, 1x/day", duration: "3 months", notes: "Para sa fatty liver; pampatunaw ng bato sa apdo", indication: "For fatty liver & gallstones" },
  { name: "Betahistine 24mg (Vercore)", dosage: "24mg, 1 tab", frequency: "NN, 1x/day", duration: "As needed", notes: "Para sa hilo (dizziness)", indication: "For dizziness" },
  { name: "Cinnarizine 25mg (Dizzinon)", dosage: "25mg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "As needed", notes: "Para sa hilo (dizziness)", indication: "For dizziness" },
  { name: "Flunarizine 5mg (Flumig)", dosage: "5mg, 1 tab", frequency: "PM, 1x/day", duration: "As needed", notes: "Para sa migraine", indication: "For migraine" },
  { name: "Diosmin 450mg + Hesperidin 50mg (Diosper)", dosage: "1 tab", frequency: "NN, 1x/day", duration: "14 days", notes: "Para sa almoranas (hemorrhoids)", indication: "For hemorrhoids" },
  { name: "Policresulen + Cinchocaine Ointment (Faktu)", dosage: "Apply thin layer", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Para sa sakit ng almoranas — apply on affected area", indication: "For hemorrhoids" },
  { name: "Tranexamic Acid 500mg", dosage: "500mg, 1 tab", frequency: "AM, NN & PM (3x/day)", duration: "5 days, then PRN", notes: "Pampaampat ng dugo (for bleeding)", indication: "For bleeding" },
  { name: "Sulodexide 250mg LSU (Vessel Due-F)", dosage: "250mg LSU, 1 cap", frequency: "NN, 1x/day", duration: "30 days", notes: "Antithrombotic", indication: "Antithrombotic (blood thinner)" },
  { name: "Tamsulosin 400mcg", dosage: "400mcg, 1 cap", frequency: "NN, 1x/day", duration: "90 days", notes: "Para sa prostate", indication: "For prostate" },
  { name: "Finasteride 5mg", dosage: "5mg, 1 tab", frequency: "NN, 1x/day", duration: "90 days", notes: "Para sa prostate", indication: "For prostate" },
];

const COMMON_MEDS_PEDS = [
  { name: "Cefpodoxime 100mg/5mL (Swich)", dosage: "1.5mL", frequency: "AM & PM (2x/day)", duration: "7 days", notes: "Antibiotic — after meals", indication: "Antibiotic" },
  { name: "Cefuroxime 250mg/5mL (Eroxime)", dosage: "1.5mL", frequency: "AM & PM (2x/day)", duration: "7 days", notes: "Antibiotic — after meals", indication: "Antibiotic" },
  { name: "Cefixime 100mg/5mL (Zelpis)", dosage: "1.5mL", frequency: "AM & PM (2x/day)", duration: "7 days", notes: "Antibiotic — after meals", indication: "Antibiotic" },
  { name: "N-Acetylcysteine 200mg", dosage: "1 tab/sachet", frequency: "AM & PM (2x/day)", duration: "7 days", notes: "Pampatunaw ng plema (mucolytic) — before bedtime", indication: "Mucolytic (pampatunaw ng plema)" },
  { name: "Cetirizine 5mg/5mL (Cetzy)", dosage: "5mL", frequency: "PM, 1x/day", duration: "7 days", notes: "For colds / allergy", indication: "For colds/allergy" },
  { name: "Salbutamol nebule + 1mL Sodium Chloride", dosage: "1 nebule + 1mL NSS", frequency: "AM, NN & PM (3x/day)", duration: "5 days", notes: "For difficulty breathing", indication: "Bronchodilator — for difficulty breathing" },
  { name: "Oregano Syrup", dosage: "5mL", frequency: "AM, NN & PM (3x/day)", duration: "5 days", notes: "For cough", indication: "For cough" },
  { name: "Prednisone 10mg/5mL", dosage: "5mL", frequency: "NN, 1x/day", duration: "5 days", notes: "Anti-inflammatory (duration/remarks blank in source — confirm before dispensing)", indication: "Anti-inflammatory" },
  { name: "Prednisolone 20mg/5mL (Medsone)", dosage: "5mL", frequency: "NN, 1x/day", duration: "5 days", notes: "Anti-inflammatory — after meals", indication: "Anti-inflammatory" },
  { name: "Salbutamol for nebulization (Ventar) + 1mL Sodium Chloride", dosage: "1mL + 1mL NSS", frequency: "AM, NN & PM (3x/day)", duration: "4 days or PRN", notes: "For difficulty breathing", indication: "Bronchodilator — for difficulty breathing" },
  { name: "Vitamin C + Zinc (Pediafortan C Plus)", dosage: "5mL", frequency: "NN, 1x/day", duration: "30 days", notes: "", indication: "Supplement — for immune support" },
  { name: "Multivitamins + Iron", dosage: "5mL", frequency: "NN, 1x/day", duration: "30 days", notes: "", indication: "Supplement" },
  { name: "Ambroxol Drops", dosage: "1mL", frequency: "AM, NN & PM (3x/day)", duration: "5 days", notes: "For phlegm", indication: "Mucolytic (for phlegm)" },
  { name: "Paracetamol 250mg/5mL", dosage: "5mL", frequency: "Every 4 hours, PRN", duration: "As needed", notes: "For fever or pain", indication: "For fever or pain" },
  { name: "Co-Amoxiclav 457mg/5mL (Clavoxtin)", dosage: "2.5mL", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antibiotic — after meals", indication: "Antibiotic" },
  { name: "Co-Amoxiclav 156.25mg/5mL (Colav)", dosage: "2.5mL", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antibiotic — after meals", indication: "Antibiotic" },
  { name: "Co-Amoxiclav 312.5mg/5mL (Colav)", dosage: "2.5mL", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antibiotic — after meals", indication: "Antibiotic" },
  { name: "Amoxicillin 100mg/mL", dosage: "0.6mL", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antibiotic", indication: "Antibiotic" },
  { name: "Cetirizine 2.5mg/mL", dosage: "mL (see chart)", frequency: "PM, 1x/day", duration: "7 days", notes: "For colds / allergy", indication: "For colds/allergy" },
  { name: "Vitamin C + Zinc (Orazinc Plus)", dosage: "mL (see chart)", frequency: "NN, 1x/day", duration: "30 days", notes: "For resistance / immune support", indication: "Supplement — for immune support" },
  { name: "Multivitamins", dosage: "mL (see chart)", frequency: "NN, 1x/day", duration: "30 days", notes: "Supplement", indication: "Supplement" },
  { name: "Guaifenesin + Phenylpropanolamine + Chlorphenamine", dosage: "2.5mL", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "For cough, colds & allergy", indication: "For cough, colds & allergy" },
  { name: "Guaifenesin + Salbutamol", dosage: "5mL", frequency: "AM, NN & PM (3x/day)", duration: "5 days", notes: "For phlegm & to loosen airways", indication: "For phlegm & difficulty breathing" },
  { name: "Phenylephrine + Brompheniramine Syrup (Congestap)", dosage: "5mL", frequency: "AM, NN & PM (3x/day)", duration: "5 days", notes: "For colds", indication: "For colds" },
  { name: "Oral Rehydration Salt Solution (Vivalyte)", dosage: "1 sachet", frequency: "AM, NN & PM (3x/day)", duration: "As needed", notes: "Consume 3 sachets in a day", indication: "For dehydration" },
  { name: "Dibencozide 3mg (Heraclene Forte)", dosage: "3mg, 1 tab", frequency: "NN, 1x/day", duration: "30 days", notes: "Pampagana kumain (appetite stimulant)", indication: "Appetite stimulant" },
  { name: "Metronidazole 125mg/5mL", dosage: "mL (see chart)", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antibiotic — after meals", indication: "Antibiotic" },
  { name: "Cefaclor 250mg/5mL", dosage: "mL (see chart)", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antibiotic — after meals", indication: "Antibiotic" },
  { name: "Albendazole 400mg", dosage: "1 tablet", frequency: "Once daily", duration: "1 day", notes: "Deworming", indication: "Deworming" },
  { name: "Racecadotril 30mg", dosage: "1 sachet/tab", frequency: "AM, NN & PM (3x/day)", duration: "Until 2 formed stools", notes: "Pampabuo ng dumi — for diarrhea", indication: "For diarrhea" },
  { name: "Bacillus Clausii (BifiKid)", dosage: "1 vial/sachet", frequency: "AM & PM (2x/day)", duration: "5 days", notes: "Probiotic — 1 hr after antibiotics", indication: "Probiotic" },
  { name: "Bacillus Clausi Chewable (Proguthera)", dosage: "1 tab", frequency: "AM & PM (2x/day)", duration: "5 days", notes: "Probiotic — 1 hr after antibiotics", indication: "Probiotic" },
  { name: "Lactobacillus reuteri", dosage: "5 drops/mL", frequency: "NN, 1x/day", duration: "5 days", notes: "Probiotic", indication: "Probiotic" },
  { name: "Glycerin Pedia Suppository", dosage: "1 suppository", frequency: "NN, as needed", duration: "As needed", notes: "For constipation", indication: "For constipation" },
  { name: "Zinc Gluconate 70mg/5mL", dosage: "mL (see chart)", frequency: "AM & PM (2x/day)", duration: "30 days", notes: "Supplement", indication: "Supplement" },
  { name: "Domperidone 5mg/5mL", dosage: "mL (see chart)", frequency: "AM, NN & PM (3x/day)", duration: "As needed", notes: "For vomiting", indication: "For vomiting" },
  { name: "Metoclopromide 5mg/5mL", dosage: "mL (see chart)", frequency: "AM, NN & PM (3x/day)", duration: "As needed", notes: "For vomiting", indication: "For vomiting" },
  { name: "Gut Biota", dosage: "1 sachet/tab", frequency: "NN, 1x/day", duration: "7 days", notes: "Probiotic", indication: "Probiotic" },
  { name: "Aluminum + Magnesium + Simethicone", dosage: "10mL", frequency: "AM, NN & PM (3x/day)", duration: "5 days", notes: "For stomach pain — after meals", indication: "For stomach pain" },
  { name: "Budesonide nebule", dosage: "1 nebule", frequency: "NN, 1x/day", duration: "5 days", notes: "Pampaluwag ng daluyan ng hangin — for breathing", indication: "For breathing (bronchodilator/steroid)" },
  { name: "Montelukast 4mg", dosage: "1 tab", frequency: "PM, 1x/day", duration: "30 days", notes: "For asthma & allergy", indication: "For asthma & allergy" },
  { name: "Lactulose Syrup", dosage: "10mL", frequency: "PM, 1x/day", duration: "As needed", notes: "Stool softener — for constipation", indication: "Stool softener — for constipation" },
  { name: "Dicycloverine 10mg/5mL", dosage: "5mL", frequency: "AM, NN & PM (3x/day)", duration: "As needed", notes: "For tummy pain", indication: "For tummy pain" },
  { name: "Esomeprazole 10mg sachet", dosage: "1 sachet", frequency: "AM, 1x/day", duration: "7 days", notes: "For hyperacidity/stomach pain — 30 min before breakfast", indication: "For hyperacidity/stomach pain" },
  { name: "Clindamycin 75mg/5mL", dosage: "10mL", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antibiotic", indication: "Antibiotic" },
  { name: "Mupirocin Ointment", dosage: "Apply thin layer", frequency: "AM, NN & PM (3x/day)", duration: "2 weeks", notes: "Antibiotic ointment — apply on affected area", indication: "Antibiotic ointment" },
  { name: "Cloxacillin 250mg/5mL (Clozac)", dosage: "mL (see chart)", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antibiotic", indication: "Antibiotic" },
  { name: "Clotrimazole Cream", dosage: "Apply thin layer", frequency: "AM, NN & PM (3x/day)", duration: "2 weeks", notes: "Antifungal — apply on affected area", indication: "Antifungal" },
  { name: "Physiogel Ai Cream", dosage: "Apply thin layer", frequency: "AM & PM (2x/day)", duration: "Daily", notes: "Moisturizer", indication: "Moisturizer" },
  { name: "Miconazole Oral Gel (Daktarin)", dosage: "1 application", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "Antifungal — apply over the mouth after meals", indication: "Antifungal (oral thrush)" },
  { name: "Ketoconazole Shampoo", dosage: "1 sachet", frequency: "3x a week", duration: "1 month, then once/week for 2 months", notes: "Antifungal", indication: "Antifungal" },
  { name: "PND (Polymyxin B, Neomycin, Dexamethasone) Otic Drops", dosage: "4 drops", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "For affected ear", indication: "Antibiotic — for ear infection" },
  { name: "Gentamicin Otic Drops", dosage: "3 drops", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "For affected ear", indication: "Antibiotic — for ear infection" },
  { name: "Ofloxacin Otic Drops", dosage: "5 drops", frequency: "AM, NN & PM (3x/day)", duration: "7 days", notes: "For affected ear", indication: "Antibiotic — for ear infection" },
];

// Used to seed the database the first time the app runs — after that, the
// database is the source of truth and these are never read again.
const defaultCommonMeds = () => {
  const merged = [...COMMON_MEDS_ADULT, ...COMMON_MEDS_PEDS];
  const seen = new Set();
  return merged.filter((m) => {
    const key = m.name.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// One starter template built from the clinic's own pediatric pneumonia/URTI pad —
// everything else starts empty; add more from the new "Rx Templates" page in-app.
const defaultRxTemplates = () => [
  {
    id: "seed-pcap-ab",
    label: "PCAP A-B",
    meds: [
      { name: "Cefuroxime 250mg/5mL (Eroxime)", qty: "1", am: "1.5mL", nn: "0", pm: "1.5mL", remarks: "for 7 days after meals", indication: "Antibiotic" },
      { name: "Co-Amoxiclav 312.5mg/5mL (Colav)", qty: "1", am: "1.5mL", nn: "1.5mL", pm: "1.5mL", remarks: "for 7 days after meals", indication: "Antibiotic" },
      { name: "Cefixime 100mg/5mL (Zelpis)", qty: "1", am: "1.5mL", nn: "0", pm: "1.5mL", remarks: "for 7 days after meals", indication: "Antibiotic" },
      { name: "N-Acetylcysteine 200mg", qty: "10", am: "1", nn: "0", pm: "1", remarks: "for 5 days", indication: "Mucolytic (pampatunaw ng plema)" },
      { name: "Cetirizine 5mg/5mL (Cetzy)", qty: "1", am: "0", nn: "0", pm: "", remarks: "for 7 days", indication: "For colds/allergy" },
      { name: "Salbutamol nebule + 1mL Sodium Chloride", qty: "15", am: "1", nn: "1", pm: "1", remarks: "for 5 days", indication: "Bronchodilator — for difficulty breathing" },
      { name: "Prednisolone 20mg/5mL (Medsone)", qty: "1", am: "0", nn: "", pm: "0", remarks: "for 5 days after meals", indication: "Anti-inflammatory" },
      { name: "Vitamin C + Zinc (Pediafortan C Plus)", qty: "2", am: "0", nn: "1", pm: "0", remarks: "for 30 days", indication: "Supplement — for immune support" },
      { name: "Multivitamins + Iron", qty: "2", am: "0", nn: "", pm: "0", remarks: "for 30 days", indication: "Supplement" },
      { name: "Paracetamol 250mg/5mL", qty: "1", am: "", nn: "", pm: "", remarks: "every 4 hours for fever or pain", indication: "For fever or pain" },
      { name: "Oral Rehydration Salt Solution (Vivalyte)", qty: "9", am: "1", nn: "1", pm: "1", remarks: "consume 3 sachets in a day", indication: "For dehydration" },
      { name: "Guaifenesin + Phenylpropanolamine + Chlorphenamine", qty: "1", am: "2.5mL", nn: "2.5mL", pm: "2.5mL", remarks: "for 7 days", indication: "For cough, colds & allergy" },
      { name: "Guaifenesin + Salbutamol", qty: "1", am: "5mL", nn: "5mL", pm: "5mL", remarks: "for 5 days", indication: "For phlegm & difficulty breathing" },
      { name: "Phenylephrine + Brompheniramine Syrup (Congestap)", qty: "1", am: "5mL", nn: "5mL", pm: "5mL", remarks: "for 5 days", indication: "For colds" },
      { name: "Dibencozide 3mg (Heraclene Forte)", qty: "90", am: "0", nn: "1", pm: "0", remarks: "for 30 days", indication: "Appetite stimulant" },
    ],
  },
];

// Saved bundles of commonly-requested lab/diagnostic tests — starts empty, built entirely in-app.
const defaultLabTemplates = () => [];

/* ---------------- Physical exam checklist items (from clinic exam form) ---------------- */
const SYMPTOM_CHECKLIST = [
  "Abdominal pains", "Allergies", "Bleeding tendency", "Bloody or Black Stool",
  "Blurring of vision/Eye problem", "Chest pain/Heaviness/Palpitation", "Constipation/Diarrhea",
  "Dizziness or Balance Problem", "Easily tires on ordinary activity/Walking", "Elevated blood pressure",
  "Elevated blood sugar", "Exposure to Tuberculosis", "Feet swelling/Joint swelling",
  "Frequent Headache/Migraine", "Genital organ problem/Discharges", "Hearing defect/Ear problem",
  "Loss of appetite", "Loss of consciousness", "Nervousness/Depression", "Persistent Cough",
  "Shortness of Breath", "Sleeping problems", "Skin problem/Cyst/Lump/Mass", "Sore throat/Colds/Sneezing",
  "Urination problem", "Weakness/Paralysis/Numbness/Tremors", "Weight loss/Weight gain", "Yellowing of skin or eyes",
];

const PAST_HISTORY_CHECKLIST = [
  "Hypertension", "Diabetes Mellitus", "Bronchial Asthma", "Malignancy", "Heart Disease",
  "Hepatitis", "Measles", "Mumps", "Primary Complex", "Chicken Pox", "Tuberculosis",
];

const FAMILY_HISTORY_CHECKLIST = [
  "Asthma", "Diabetes Mellitus", "Goiter", "Heart Disease", "Hypertension (BP 140/90 and above)",
  "Kidney Disease", "Psychiatric Problem", "Pulmonary Tuberculosis",
];

/* ---------------- Laboratory & diagnostic test checklist (from clinic lab request pad) ---------------- */
const LAB_TEST_CHECKLIST = [
  "CBC", "Urinalysis", "Fecalysis", "FBS", "HbA1C", "Lipid Profile", "Cholesterol", "Triglycerides",
  "BUN", "Creatinine", "Uric Acid", "SGPT", "SGOT", "Sodium", "Potassium", "ECG", "2D Echo",
  "Thyroid Function Test", "TSH", "FT3", "FT4",
  "Chest Xray", "Sputum GeneXpert", "PPD Test", "Prothrombin Time", "Partial Thromboplastin Time",
  "Troponin I", "CK-MB", "ESR", "CRP", "ANA", "Pregnancy Test", "Fecal Occult Blood Test",
  "ABO RH Typing", "HbsAg screening", "VDRL screening", "HIV Screening",
];
// These four need a companion blank (e.g. "Xray: chest, lateral view") rather than a plain checkbox.
const LAB_TEST_WITH_DETAIL = ["Xray", "Ultrasound", "CT-Scan", "Others"];

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function calcAge(dobStr) {
  if (!dobStr) return null;
  const dob = new Date(dobStr);
  if (isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
}

// ---- Duplicate patient detection ----
function normNameTokens(name) {
  return String(name || "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(jr|sr|ii|iii)\b\.?/g, " ")
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .sort();
}
function editDistanceAtMost1(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
// Returns [{ patient, level: "exact" | "possible", reason }]
function findDuplicatePatients(patients, { name, dob }, excludeId) {
  const tokens = normNameTokens(name);
  if (tokens.length === 0) return [];
  const joined = tokens.join(" ");
  const age = calcAge(dob);
  const out = [];
  for (const p of patients || []) {
    if (excludeId && p.id === excludeId) continue;
    const pt = normNameTokens(p.name);
    if (pt.length === 0) continue;
    const sameName = pt.join(" ") === joined;
    const similarName = !sameName && pt.length === tokens.length && pt.join(" ").length > 3 && editDistanceAtMost1(pt.join(" "), joined);
    if (!sameName && !similarName) continue;
    const bothDob = !!dob && !!p.dob;
    const sameDob = bothDob && dob === p.dob;
    const pAge = calcAge(p.dob);
    const sameAge = !bothDob && age !== null && pAge !== null && age === pAge;
    if (sameName && sameDob) out.push({ patient: p, level: "exact", reason: "Same name and date of birth" });
    else if (sameName && sameAge) out.push({ patient: p, level: "exact", reason: "Same name and age" });
    else if (sameName && !bothDob && (age === null || pAge === null)) out.push({ patient: p, level: "possible", reason: "Same name (date of birth missing on one chart)" });
    else if (similarName && sameDob) out.push({ patient: p, level: "possible", reason: "Similar spelling and same date of birth" });
    else if (similarName && sameAge) out.push({ patient: p, level: "possible", reason: "Similar spelling and same age" });
  }
  return out.sort((x, y) => (x.level === y.level ? 0 : x.level === "exact" ? -1 : 1));
}

function fmtDate(d) {
  if (!d) return "—";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function fmtDateTime(d) {
  if (!d) return "—";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleString(undefined, {
    year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

/* ---------------- Pulse divider (signature element) ---------------- */
function PulseDivider() {
  return (
    <div className="pulse-wrap" aria-hidden="true">
      <svg viewBox="0 0 600 40" preserveAspectRatio="none" className="pulse-svg">
        <line x1="0" y1="20" x2="600" y2="20" className="pulse-baseline" />
        <path
          className="pulse-line"
          d="M0,20 L230,20 L250,4 L266,36 L282,20 L300,20 L312,20 L322,8 L334,20 L600,20"
          fill="none"
        />
      </svg>
      <style>{`
        .pulse-wrap { width: 100%; overflow: hidden; height: 20px; }
        .pulse-svg { width: 100%; height: 20px; display: block; }
        .pulse-baseline { stroke: #DCE3E1; stroke-width: 1; }
        .pulse-line {
          stroke: #0F5E56;
          stroke-width: 1.75;
          stroke-linecap: round;
          stroke-linejoin: round;
          stroke-dasharray: 900;
          stroke-dashoffset: 900;
          animation: draw 1.6s ease-out forwards;
        }
        @keyframes draw { to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) {
          .pulse-line { animation: none; stroke-dashoffset: 0; }
        }
      `}</style>
    </div>
  );
}

/* ---------------- Storage helpers ---------------- */
// Remembers exactly which database version this session last saw (its updated_at) and the
// data object that matches it. saveWithConflictRetry uses this to skip re-downloading the
// whole ~4 MB record before every save when nobody else has saved in the meantime — the
// write itself is still the same atomic "only if updated_at is unchanged" check, so this
// changes how much is downloaded, not how safe the save is.
let lastSynced = { updatedAt: null, data: null };

async function loadClinicData() {
  const { data, error } = await supabase.from("app_state").select("value, updated_at").eq("key", "clinic-data").maybeSingle();
  if (error) { console.error("loadClinicData failed", error); lastSynced = { updatedAt: null, data: null }; return emptyData(); }
  const result = data ? { ...emptyData(), ...data.value } : emptyData();
  lastSynced = data ? { updatedAt: data.updated_at, data: result } : { updatedAt: null, data: null };
  return result;
}

// Audit log housekeeping. The activity log only ever grows and was about 30% of the whole
// clinic-data record, so it was making every load and every save bigger for no benefit
// during a normal day. Entries older than AUDIT_KEEP_DAYS are moved — never deleted — into
// month-sized archive rows (audit-archive-YYYY-MM) that the app never downloads on its own.
// An entry is only removed from the live record AFTER its archive write succeeded, and the
// move happens in batches (AUDIT_TRIM_MIN_BATCH) so it isn't touching the archive on every save.
const AUDIT_KEEP_DAYS = 60;
const AUDIT_TRIM_MIN_BATCH = 150;

function splitAuditLog(log, nowMs = Date.now()) {
  const cutoff = new Date(nowMs - AUDIT_KEEP_DAYS * 86400000).toISOString();
  const keep = [];
  const old = [];
  for (const entry of log || []) {
    if (entry && typeof entry.date === "string" && entry.date < cutoff) old.push(entry);
    else keep.push(entry);
  }
  return { keep, old };
}

async function archiveAuditEntries(entries) {
  const byMonth = new Map();
  for (const e of entries) {
    const month = e.date.slice(0, 7); // YYYY-MM
    if (!byMonth.has(month)) byMonth.set(month, []);
    byMonth.get(month).push(e);
  }
  for (const [month, list] of byMonth) {
    const archiveKey = `audit-archive-${month}`;
    const { data: row, error: readError } = await supabase.from("app_state").select("value").eq("key", archiveKey).maybeSingle();
    if (readError) { console.error("archiveAuditEntries: read failed", readError); return false; }
    const existing = row && Array.isArray(row.value) ? row.value : [];
    const byId = new Map(existing.map((x) => [x.id, x]));
    for (const e of list) byId.set(e.id, e);
    const { error: writeError } = await supabase.from("app_state").upsert({ key: archiveKey, value: Array.from(byId.values()), updated_at: new Date().toISOString() });
    if (writeError) { console.error("archiveAuditEntries: write failed", writeError); return false; }
  }
  return true;
}

async function trimAuditLogIfNeeded(merged) {
  const { keep, old } = splitAuditLog(merged.auditLog);
  if (old.length < AUDIT_TRIM_MIN_BATCH) return merged;
  const archived = await archiveAuditEntries(old);
  return archived ? { ...merged, auditLog: keep } : merged; // if archiving failed, trim nothing
}
// Merges one field's new value against the freshest database copy. Every array in this
// data model (patients, appointments, treatmentPlans, prescriptions, certificates,
// physicalExams, labRequests, auditLog...) holds records with a unique `id`, so for those
// we merge record-by-record: a record one save added or edited survives alongside a
// DIFFERENT record another save added or edited to the same array, rather than one whole
// save overwriting the other's work. Anything that isn't an id-keyed array falls back to
// "the new value wins" — safe here because saveWithConflictRetry below only ever calls
// this for a field that actually changed (see its diffing loop).
//
// Critically, this recurses: a patient record itself has fields (like `history`, its
// chart notes) that are ALSO id-keyed arrays. Without recursing into those, two saves
// that both touch the SAME patient — one adding a chart note, another editing something
// else on that same patient — would still be treated as a single conflicting unit, and
// whichever save landed would silently replace the whole patient record, discarding the
// other's edit even though the two never actually touched the same piece of data. This
// is exactly what let a chart note vanish on Sep 30 even after the top-level fix.
function mergeField(freshValue, staleValue, nextValue) {
  if (!Array.isArray(nextValue) || !Array.isArray(freshValue) || !nextValue.every((x) => x && typeof x === "object" && "id" in x)) {
    return nextValue;
  }
  const staleById = new Map((staleValue || []).map((x) => [x.id, x]));
  const freshById = new Map(freshValue.map((x) => [x.id, x]));
  const merged = new Map(freshById); // start from what's really in the database
  for (const item of nextValue) {
    const staleVersion = staleById.get(item.id);
    if (staleVersion === item) continue; // unchanged since `stale` — leave fresh's version
    const freshVersion = freshById.get(item.id);
    // This record exists in both fresh and this session's prior knowledge, and this
    // session changed it — recurse into ITS fields, rather than replacing it whole, so a
    // different field changed by another save (or another item in one of ITS OWN nested
    // arrays) survives too.
    merged.set(item.id, freshVersion && staleVersion ? mergeRecord(freshVersion, staleVersion, item) : item);
  }
  // Deletions: anything this session knew about (`stale`) that is no longer in `next` was
  // removed by this session on purpose — drop it from the merged result too. Without this,
  // starting from the database's copy meant a cancelled appointment (or any removed record)
  // was silently put back by the merge, so deleting never stuck. Records that exist only in
  // `fresh` (added by another account since this session last loaded) are untouched.
  const nextIds = new Set(nextValue.map((x) => x.id));
  for (const id of staleById.keys()) {
    if (!nextIds.has(id)) merged.delete(id);
  }
  return Array.from(merged.values());
}

// Merges one field of a single record: same idea as mergeField's top-level diffing loop,
// just one level down, so it can recurse arbitrarily deep (a patient's chart notes are
// the only case today, but this makes no assumption about depth).
function mergeRecord(freshRecord, staleRecord, nextRecord) {
  const merged = { ...freshRecord };
  for (const key of Object.keys(nextRecord)) {
    if (nextRecord[key] !== staleRecord[key]) merged[key] = mergeField(freshRecord[key], staleRecord[key], nextRecord[key]);
  }
  return merged;
}

// The safe way to save clinic-data, used everywhere a save happens (both the normal
// persist() below and the one-time startup backfill). Two accounts (front desk and
// doctor) are open at once as a matter of course, and this record holds everything —
// patients, appointments, all of it — as one block rather than one row per record, so
// naively overwriting it is how a patient someone just added can silently vanish when a
// second, unrelated save lands right after.
//
// A first version of this fix re-checked the database immediately before writing, which
// closed most of that gap but not all of it: two saves close enough together in time
// could still both read before either had written, so both would build their merge on
// the same "before" snapshot and one would still overwrite the other — which is exactly
// what happened on Sep 30 despite that fix being live. This version closes the gap
// completely: the check and the write happen as a single atomic database operation
// (UPDATE ... WHERE updated_at = <the value just read>), so if anything else has saved
// in between, the write itself is rejected outright rather than merely racing another
// write — and only then does this retry: re-read whatever is now actually there, rebuild
// the merge on top of that, and try again. Every attempt is genuinely atomic; nothing
// prevents readers using loadClinicData meanwhile, only concurrent WRITERS collide, and
// only that collision is what's being resolved here.
async function saveWithConflictRetry(stale, next) {
  // Fast path: if `stale` is exactly the copy this session last loaded or saved, and the
  // database row still carries the updated_at we remember, nobody else has saved since — so
  // there is nothing fresh to download and merge, and we can write straight away. The write
  // is still the atomic "only if updated_at is unchanged" operation; if someone else DID
  // save in the meantime it simply matches no row, and we fall through to the full
  // read-merge-retry loop below, exactly as before.
  if (lastSynced.updatedAt && lastSynced.data && stale === lastSynced.data) {
    const mergedBase = { ...stale };
    for (const key of Object.keys(next)) {
      if (next[key] !== stale[key]) mergedBase[key] = mergeField(stale[key], stale[key], next[key]);
    }
    const merged = await trimAuditLogIfNeeded(mergedBase);
    const nowIso = new Date().toISOString();
    const { data: updatedRows, error: updateError } = await supabase
      .from("app_state")
      .update({ value: merged, updated_at: nowIso })
      .eq("key", "clinic-data")
      .eq("updated_at", lastSynced.updatedAt)
      .select("updated_at");
    if (updateError) { console.error("saveWithConflictRetry: fast update failed", updateError); return { ok: false, reason: "network" }; }
    if (updatedRows && updatedRows.length > 0) {
      lastSynced = { updatedAt: nowIso, data: merged };
      return { ok: true, data: merged };
    }
    // Someone else saved first — continue into the full path below.
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data: row, error: readError } = await supabase.from("app_state").select("value, updated_at").eq("key", "clinic-data").maybeSingle();
    if (readError) { console.error("saveWithConflictRetry: read failed", readError); return { ok: false, reason: "network" }; }
    const fresh = row ? { ...emptyData(), ...row.value } : emptyData();
    const expectedUpdatedAt = row ? row.updated_at : null;
    const mergedBase = { ...fresh };
    for (const key of Object.keys(next)) {
      if (next[key] !== stale[key]) mergedBase[key] = mergeField(fresh[key], stale[key], next[key]);
    }
    const merged = await trimAuditLogIfNeeded(mergedBase);
    const nowIso = new Date().toISOString();
    if (expectedUpdatedAt === null) {
      // No row exists yet — create it. If another save creates it first in the meantime,
      // this fails on the key's uniqueness constraint; treat that as a conflict and retry
      // as a normal update on the next loop iteration.
      const { error: insertError } = await supabase.from("app_state").insert({ key: "clinic-data", value: merged, updated_at: nowIso });
      if (!insertError) { lastSynced = { updatedAt: nowIso, data: merged }; return { ok: true, data: merged }; }
      if (insertError.code !== "23505") { console.error("saveWithConflictRetry: insert failed", insertError); return { ok: false, reason: "network" }; }
      continue;
    }
    const { data: updatedRows, error: updateError } = await supabase
      .from("app_state")
      .update({ value: merged, updated_at: nowIso })
      .eq("key", "clinic-data")
      .eq("updated_at", expectedUpdatedAt)
      .select("updated_at");
    if (updateError) { console.error("saveWithConflictRetry: update failed", updateError); return { ok: false, reason: "network" }; }
    if (updatedRows && updatedRows.length > 0) { lastSynced = { updatedAt: nowIso, data: merged }; return { ok: true, data: merged }; }
    // Someone else's write landed between our read and write attempt — loop and retry
    // against whatever is now actually there.
  }
  return { ok: false, reason: "conflict" };
}
async function loadClinicInfo() {
  const { data, error } = await supabase.from("app_state").select("value").eq("key", "clinic-info").maybeSingle();
  if (error) { console.error("loadClinicInfo failed", error); return defaultClinicInfo(); }
  return data ? { ...defaultClinicInfo(), ...data.value } : defaultClinicInfo();
}
async function saveClinicInfo(info) {
  const { error } = await supabase.from("app_state").upsert({ key: "clinic-info", value: info, updated_at: new Date().toISOString() });
  if (error) console.error("saveClinicInfo failed", error);
}
async function loadAllStaffProfiles() {
  const { data, error } = await supabase.from("staff_profiles").select("id, name, role");
  if (error) { console.error("loadAllStaffProfiles failed", error); return []; }
  return data || [];
}
async function loadMyProfile(userId) {
  const { data, error } = await supabase.from("staff_profiles").select("id, name, role, pin_hash").eq("id", userId).maybeSingle();
  if (error) { console.error("loadMyProfile failed", error); return null; }
  return data;
}
async function saveMyProfile(userId, name, role) {
  const { error } = await supabase.from("staff_profiles").upsert({ id: userId, name, role });
  if (error) console.error("saveMyProfile failed", error);
}
// Hashes a PIN with SHA-256 before it's ever stored or compared — the raw digits are never sent
// anywhere or kept in state. A 4-digit PIN only has 10,000 possible values, so this protects
// against a casual glance at the stored data, not against someone deliberately trying every
// combination against a copy of the hash — it's meant as a fast convenience check, not a
// replacement for the account password itself.
async function hashPin(pin) {
  const enc = new TextEncoder().encode(pin);
  const digest = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function saveMyPinHash(userId, pinHash) {
  const { error } = await supabase.from("staff_profiles").update({ pin_hash: pinHash }).eq("id", userId);
  if (error) console.error("saveMyPinHash failed", error);
}
async function loadCommonMeds() {
  const { data, error } = await supabase.from("app_state").select("value").eq("key", "common-meds").maybeSingle();
  if (error) { console.error("loadCommonMeds failed", error); return defaultCommonMeds(); }
  if (!data) return defaultCommonMeds();
  const v = data.value;
  // Migrate old {adult:[...], peds:[...]} shape (from before the lists were combined)
  // into a single flat list, so nothing entered earlier gets lost.
  if (Array.isArray(v)) return v;
  if (v && (Array.isArray(v.adult) || Array.isArray(v.peds))) {
    const merged = [...(v.adult || []), ...(v.peds || [])];
    const seen = new Set();
    const flat = merged.filter((m) => {
      const key = (m.name || "").trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    await saveCommonMeds(flat); // persist the migration so it only happens once
    return flat;
  }
  return defaultCommonMeds();
}
async function saveCommonMeds(meds) {
  const { error } = await supabase.from("app_state").upsert({ key: "common-meds", value: meds, updated_at: new Date().toISOString() });
  if (error) console.error("saveCommonMeds failed", error);
}
async function loadRxTemplates() {
  const { data, error } = await supabase.from("app_state").select("value").eq("key", "rx-templates").maybeSingle();
  if (error) { console.error("loadRxTemplates failed", error); return defaultRxTemplates(); }
  if (!data) return defaultRxTemplates();
  const v = data.value;
  // Migrate old {adult:[...], peds:[...]} shape into one flat list of templates.
  if (Array.isArray(v)) return v;
  if (v && (Array.isArray(v.adult) || Array.isArray(v.peds))) {
    const flat = [...(v.adult || []), ...(v.peds || [])];
    await saveRxTemplates(flat); // persist the migration so it only happens once
    return flat;
  }
  return defaultRxTemplates();
}
async function saveRxTemplates(templates) {
  const { error } = await supabase.from("app_state").upsert({ key: "rx-templates", value: templates, updated_at: new Date().toISOString() });
  if (error) console.error("saveRxTemplates failed", error);
}
async function loadLabTemplates() {
  const { data, error } = await supabase.from("app_state").select("value").eq("key", "lab-templates").maybeSingle();
  if (error) { console.error("loadLabTemplates failed", error); return defaultLabTemplates(); }
  if (!data) return defaultLabTemplates();
  return Array.isArray(data.value) ? data.value : defaultLabTemplates();
}
async function saveLabTemplates(templates) {
  const { error } = await supabase.from("app_state").upsert({ key: "lab-templates", value: templates, updated_at: new Date().toISOString() });
  if (error) console.error("saveLabTemplates failed", error);
}
async function loadDosingRules() {
  const { data, error } = await supabase.from("app_state").select("value").eq("key", "dosing-rules").maybeSingle();
  if (error) { console.error("loadDosingRules failed", error); return defaultDosingRules(); }
  if (!data) return defaultDosingRules();
  return Array.isArray(data.value) ? data.value : defaultDosingRules();
}
async function saveDosingRules(rules) {
  const { error } = await supabase.from("app_state").upsert({ key: "dosing-rules", value: rules, updated_at: new Date().toISOString() });
  if (error) console.error("saveDosingRules failed", error);
}

// A short notice shown on the public booking website (e.g. "Closed this Saturday for a
// holiday"). Stored the same way as clinic info, but also readable by the public site itself —
// see the extra RLS policy in schema-notice.sql.
const defaultScheduleNotice = () => ({ message: "", active: false });
async function loadScheduleNotice() {
  const { data, error } = await supabase.from("app_state").select("value").eq("key", "schedule-notice").maybeSingle();
  if (error) { console.error("loadScheduleNotice failed", error); return defaultScheduleNotice(); }
  if (!data) return defaultScheduleNotice();
  return { ...defaultScheduleNotice(), ...data.value };
}
async function saveScheduleNotice(notice) {
  const { error } = await supabase.from("app_state").upsert({ key: "schedule-notice", value: notice, updated_at: new Date().toISOString() });
  if (error) console.error("saveScheduleNotice failed", error);
}

// Online booking requests from the public website — stored in their own table (not app_state)
// since the public site needs to INSERT into it without ever being able to read other patients'
// data back. See schema-booking.sql.
async function loadPendingRegistrations() {
  const { data, error } = await supabase
    .from("patient_registrations")
    .select("*")
    .eq("status", "pending")
    .order("appointment_date", { ascending: true })
    .order("appointment_time", { ascending: true });
  if (error) { console.error("loadPendingRegistrations failed", error); return []; }
  return data || [];
}
async function approveRegistration(registration, reviewerName) {
  const newPatientId = uid("pt");
  // Patients live inside the big clinic-data blob, so building the new patient/appointment
  // records happens in the caller (which already has the current `data` in memory) — this
  // function only marks the registration itself as approved and links the new patient id.
  const { error } = await supabase
    .from("patient_registrations")
    .update({ status: "approved", reviewed_by: reviewerName, reviewed_at: new Date().toISOString(), patient_id: newPatientId })
    .eq("id", registration.id)
    .eq("status", "pending"); // guards against double-approving if two staff click at once
  if (error) { console.error("approveRegistration failed", error); return null; }
  return newPatientId;
}
async function rejectRegistration(registrationId, reviewerName) {
  const { error } = await supabase
    .from("patient_registrations")
    .update({ status: "rejected", reviewed_by: reviewerName, reviewed_at: new Date().toISOString() })
    .eq("id", registrationId)
    .eq("status", "pending");
  if (error) console.error("rejectRegistration failed", error);
}

/* ---------------- Dose-column & remarks helpers ---------------- */
function deriveDoseSlots(freqText, doseText) {
  const f = freqText || "";
  const amt = doseText || "1";
  const hasAM = /\bAM\b/.test(f);
  const hasNN = /\bNN\b/.test(f);
  const hasPM = /\bPM\b/.test(f);
  if (!hasAM && !hasNN && !hasPM) return { am: "", nn: "", pm: "" };
  return { am: hasAM ? amt : "0", nn: hasNN ? amt : "0", pm: hasPM ? amt : "0" };
}
function buildRemarks(duration, notes) {
  const d = (duration || "").trim();
  const n = (notes || "").trim();
  let base = d;
  if (d && !/^(for|every|as needed|once|apply|\d+x)/i.test(d)) base = `for ${d}`;
  if (base && n) return `${base} — ${n}`;
  return base || n;
}

// Scans chart history (already newest-first) for the most recently recorded value of each
// vital, independently — so if weight was logged two visits ago but BP just now, both still
// show up. Falls back to blank per field if nothing's ever been recorded.
// Weight-based dosing rules — matched against a medication's name. Each rule gives a total
// daily dose per kg, split across a number of even doses per day. Add more entries here to
// extend this to other medications later; not limited to Co-Amoxiclav.
// Weight-based dosing rules — matched against a medication's name (only against liquid/syrup
// formulations, i.e. names containing an "mg/mL"-style concentration). Values are stored in the
// database and edited from Medications → Dosing Rules, not hardcoded — this default set is only
// the starting point the first time the app runs.
const defaultDosingRules = () => [
  { id: "rule-co-amoxiclav", drugMatch: "Co-Amoxiclav", mgPerKgPerDay: 40, everyHours: 8 },
  { id: "rule-cefixime", drugMatch: "Cefixime", mgPerKgPerDay: null, everyHours: null },
  { id: "rule-cetirizine", drugMatch: "Cetirizine", mgPerKgPerDay: null, everyHours: null },
  { id: "rule-paracetamol", drugMatch: "Paracetamol", mgPerKgPerDay: null, everyHours: null },
  { id: "rule-amoxicillin", drugMatch: "Amoxicillin", mgPerKgPerDay: null, everyHours: null },
  { id: "rule-cefalexin", drugMatch: "Cefalexin", mgPerKgPerDay: null, everyHours: null },
  { id: "rule-cefuroxime", drugMatch: "Cefuroxime", mgPerKgPerDay: null, everyHours: null },
  { id: "rule-cefaclor", drugMatch: "Cefaclor", mgPerKgPerDay: null, everyHours: null },
  { id: "rule-ibuprofen", drugMatch: "Ibuprofen", mgPerKgPerDay: null, everyHours: null },
  { id: "rule-domperidone", drugMatch: "Domperidone", mgPerKgPerDay: null, everyHours: null },
  { id: "rule-prednisone", drugMatch: "Prednisone", mgPerKgPerDay: null, everyHours: null },
  { id: "rule-racecadotril", drugMatch: "Racecadotril", mgPerKgPerDay: null, everyHours: null },
  { id: "rule-prednisolone", drugMatch: "Prednisolone", mgPerKgPerDay: null, everyHours: null },
];

// Roles allowed to add/edit/delete prescriptions, medications, and Rx Templates. This is a
// UI-level restriction (hides the controls), not a database-enforced one — see the note where
// it's used. Pediatrician is included alongside Physician since both are prescribing clinicians.
const CLINICAL_EDIT_ROLES = ["Nurse", "Physician", "Pediatrician"];
function canEditClinical(role) {
  return CLINICAL_EDIT_ROLES.includes(role);
}
// Electronic signing is narrower than general clinical editing — a Nurse can draft a
// prescription, lab request, or certificate, but only the licensed prescriber roles can
// electronically sign it as final.
const SIGNING_ROLES = ["Physician", "Pediatrician"];
function canSignDocuments(role) {
  return SIGNING_ROLES.includes(role);
}

// Licence numbers printed under each physician's name on prescriptions, lab/diagnostic
// requests and medical certificates. Matched on the surname inside the provider's saved name.
const PHYSICIAN_LICENSES = [
  { match: /\bmendoza\b/i, license: "150908" },
  { match: /\btabi\b/i, license: "0159606" },
  { match: /\bsubido\b/i, license: "170146" },
  { match: /\balba\b/i, license: "0137021" },
];
function licenseFor(providerName) {
  const hit = PHYSICIAN_LICENSES.find((p) => p.match.test(providerName || ""));
  return hit ? hit.license : "";
}

// Payments are for the front desk and Dr. Alba's account only. These three physicians don't see
// the Payments page, and the payment icons on their schedule rows are hidden too (their
// prescription icon stays). This hides the screens; it is not a database-level restriction.
const PAYMENTS_HIDDEN_FROM = /\b(tabi|mendoza|subido)\b/i;
function canViewPayments(user) {
  return !PAYMENTS_HIDDEN_FROM.test((user && user.name) || "");
}

function dosesPerDayFor(everyHours) {
  return everyHours ? Math.max(1, Math.round(24 / everyHours)) : null;
}

function dosingRuleLabel(rule) {
  const doses = dosesPerDayFor(rule.everyHours);
  if (!rule.mgPerKgPerDay || !doses) return `${rule.drugMatch} — not yet set`;
  return `${rule.mgPerKgPerDay} mg/kg/day ÷ ${doses} dose${doses === 1 ? "" : "s"} (every ${rule.everyHours} hours)`;
}

// Only matches liquid/syrup formulations of the drug (names with an "mg/mL"-style
// concentration) — tablets of the same drug are intentionally excluded.
function getWeightDosingRule(medName, rules) {
  if (!medName || !/mg\s*\/\s*\d*\s*mL/i.test(medName)) return null;
  const lower = medName.toLowerCase();
  return (rules || []).find((r) => lower.includes(r.drugMatch.toLowerCase())) || null;
}

// Reads the concentration straight from the medication name (e.g. "312.5mg/5mL" or
// "100mg/mL") so the suggestion always matches whichever strength is actually selected.
function computeWeightDose(medName, weightKg, rule) {
  const doses = dosesPerDayFor(rule.everyHours);
  if (!rule.mgPerKgPerDay || !doses) return null;
  const concMatch = medName.match(/(\d+(?:\.\d+)?)\s*mg\s*\/\s*(\d+)?\s*mL/i);
  if (!concMatch || !weightKg || weightKg <= 0) return null;
  const mgPerUnit = parseFloat(concMatch[1]);
  const unitMl = concMatch[2] ? parseFloat(concMatch[2]) : 1;
  const mgPerMl = mgPerUnit / unitMl;
  const totalDailyMg = rule.mgPerKgPerDay * weightKg;
  const perDoseMg = totalDailyMg / doses;
  const perDoseMl = perDoseMg / mgPerMl;
  return {
    concentrationLabel: `${mgPerUnit}mg/${unitMl}mL`,
    totalDailyMg: Math.round(totalDailyMg * 10) / 10,
    perDoseMg: Math.round(perDoseMg * 10) / 10,
    perDoseMl: Math.round(perDoseMl * 10) / 10,
  };
}

// Formats the most recently recorded vitals into one line, used to pre-fill the Objective
// field when starting a new treatment plan.
function isSameDay(dateA, dateB) {
  return (dateA || "").slice(0, 10) === (dateB || "").slice(0, 10);
}

function formatVitalsForObjective(vitals) {
  if (!vitals) return "";
  const parts = [
    vitals.weight ? `Weight: ${vitals.weight}` : "",
    vitals.bp ? `BP: ${vitals.bp}` : "",
    vitals.heartRate ? `HR: ${vitals.heartRate}` : "",
    vitals.temp ? `Temp: ${vitals.temp}` : "",
  ].filter(Boolean);
  return parts.join(", ");
}

// Small formatters for a Plan field's "Medications" / "Labs and Diagnostics" sections — shared
// by the pre-fill-on-open behavior below and the sync-into-an-existing-plan behavior further
// down (in PatientDetail's addRx / addLabRequest).
function formatMedsSection(meds) {
  if (!meds || meds.length === 0) return "";
  const medLines = meds.map((m) => {
    const dosing = [m.am, m.nn, m.pm].some(Boolean) ? `AM ${m.am || "0"} · NN ${m.nn || "0"} · PM ${m.pm || "0"}` : "";
    return [
      m.name + (m.indication ? ` (${m.indication})` : ""),
      dosing,
      m.remarks || "",
    ].filter(Boolean).join(" — ");
  });
  return `Medications\n${medLines.join("\n")}`;
}

function formatLabsSection(labData) {
  if (!labData) return "";
  const items = [
    ...(labData.tests || []),
    ...(labData.details || []).map((d) => (d.detail ? `${d.label}: ${d.detail}` : d.label)),
  ];
  return items.length > 0 ? `Labs and Diagnostics\n${items.join("\n")}` : "";
}

// Builds the Plan field's starting text — ONLY from prescriptions and lab requests already
// created THE SAME DAY as forDate, never from a previous visit. If there are several from
// today (e.g. two prescriptions), all of them are combined into one Medications section, same
// for labs — matching how appendToSameDayPlan would have built it up incrementally.
function formatPlanFromRxAndLabs(rxList, labList, forDate) {
  const sameDayRx = (rxList || []).filter((r) => isSameDay(r.date, forDate));
  const sameDayLabs = (labList || []).filter((l) => isSameDay(l.date, forDate));
  const sections = [];
  const allMeds = sameDayRx.flatMap((r) => r.meds || []);
  const medsSection = formatMedsSection(allMeds);
  if (medsSection) sections.push(medsSection);
  const allTests = sameDayLabs.flatMap((l) => l.tests || []);
  const allDetails = sameDayLabs.flatMap((l) => l.details || []);
  const labsSection = formatLabsSection({ tests: allTests, details: allDetails });
  if (labsSection) sections.push(labsSection);
  return sections.join("\n\n");
}

// After a treatment plan already exists for a patient, a prescription or lab request created
// later the same day should still land in that plan's Plan field — not just ones created
// before the plan existed. Appends rather than overwrites, so anything the doctor already
// typed into Plan is never touched, only added to.
function appendToSameDayPlan(treatmentPlans, patientId, dateISO, sectionText) {
  if (!sectionText) return { treatmentPlans, matched: false };
  let matched = false;
  const updated = treatmentPlans.map((t) => {
    if (t.patientId === patientId && isSameDay(t.date, dateISO)) {
      matched = true;
      const existing = (t.plan || "").trim();
      return { ...t, plan: existing ? `${existing}\n\n${sectionText}` : sectionText };
    }
    return t;
  });
  return { treatmentPlans: updated, matched };
}

// Joins chart notes from THE SAME DAY as forDate only — never a previous visit — into one
// block of text, used to pre-fill the Subjective field when starting a new treatment plan.
function formatChartNotesForSubjective(history, forDate) {
  if (!history || history.length === 0) return "";
  const sameDay = history.filter((h) => h.note && isSameDay(h.date, forDate));
  if (sameDay.length === 0) return "";
  return sameDay.map((h) => `[${fmtDateTime(h.date)}] ${h.note}`).join("\n\n");
}

function getLatestVitals(history) {
  const result = { weight: "", bp: "", heartRate: "", temp: "" };
  for (const h of history || []) {
    if (!result.weight && h.weight) result.weight = h.weight;
    if (!result.bp && h.bp) result.bp = h.bp;
    if (!result.heartRate && h.heartRate) result.heartRate = h.heartRate;
    if (!result.temp && h.temp) result.temp = h.temp;
    if (result.weight && result.bp && result.heartRate && result.temp) break;
  }
  return result;
}

// Fills in `indication` on any medication row that's missing it, by matching the row's name
// against the current medication catalog. Never touches a row that already has an indication
// (so anything a staff member typed by hand for a specific patient is left alone) — this only
// closes gaps for rows created before indications existed, or typed in without using a suggestion.
function backfillRowIndications(rows, medsByName) {
  let changed = false;
  const updated = (rows || []).map((row) => {
    if (row.indication) return row;
    const match = medsByName.get(row.name);
    if (match && match.indication) {
      changed = true;
      return { ...row, indication: match.indication };
    }
    return row;
  });
  return { updated, changed };
}

/* ================================================================== */

export default function ClinicEMR() {
  const [authLoading, setAuthLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [myProfile, setMyProfile] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [data, setData] = useState(emptyData());
  // Mirrors `data` on every change, so persist() below can always see exactly what
  // THIS session knew before its current save — even though persist() itself is
  // memoized once with useCallback([]) — which is what lets it tell which specific
  // records this save actually changed, as opposed to everything else in `data`
  // that just came along for the ride via object-spread.
  const dataRef = useRef(data);
  useEffect(() => { dataRef.current = data; }, [data]);
  const [staffList, setStaffList] = useState([]);
  const [clinicInfo, setClinicInfo] = useState(defaultClinicInfo());
  const [commonMeds, setCommonMeds] = useState(defaultCommonMeds());
  const [rxTemplates, setRxTemplates] = useState(defaultRxTemplates());
  const [labTemplates, setLabTemplates] = useState(defaultLabTemplates());
  const [dosingRules, setDosingRules] = useState(defaultDosingRules());
  const [pendingRegistrations, setPendingRegistrations] = useState([]);
  const [scheduleNotice, setScheduleNotice] = useState(defaultScheduleNotice());
  const [icdCodes, setIcdCodes] = useState([]);
  const [view, setView] = useState("dashboard");
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [toast, setToast] = useState(null);
  // How many saves are in flight right now — drives the "Saving…" pill, and a warning if
  // someone tries to close the tab before the save finishes.
  const [savingCount, setSavingCount] = useState(0);
  const isSaving = savingCount > 0;
  useEffect(() => {
    if (!isSaving) return undefined;
    function warn(e) { e.preventDefault(); e.returnValue = ""; }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isSaving]);

  // Watch real login state (persists across refreshes, unlike the old name-picker).
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      // Fires when someone arrives via a "set up your password" or "forgot password" email
      // link — Supabase gives them a working session at this point, but the right next step is
      // to have them actually choose a password, not drop them straight into the dashboard.
      if (event === "PASSWORD_RECOVERY") setPasswordRecovery(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Once logged in, load this staff member's profile plus the clinic's data.
  // Keyed on the user id (not the whole session object) so a background token
  // refresh doesn't trigger a full reload while someone's mid-task.
  const userId = session?.user?.id || null;
  useEffect(() => {
    if (!userId) { setMyProfile(null); return; }
    (async () => {
      setDataLoading(true);
      const [profile, d, c, allStaff, meds, templates, labTpls, dRules, pendingRegs, notice] = await Promise.all([
        loadMyProfile(userId),
        loadClinicData(),
        loadClinicInfo(),
        loadAllStaffProfiles(),
        loadCommonMeds(),
        loadRxTemplates(),
        loadLabTemplates(),
        loadDosingRules(),
        loadPendingRegistrations(),
        loadScheduleNotice(),
      ]);

      // One-time, self-healing merge: fill in `indication` on any existing Rx Template or
      // prescription rows that don't have one yet, using the medication catalog as the source
      // of truth. Only writes back to the database if something actually needed filling in.
      const medsByName = new Map(meds.map((m) => [m.name, m]));

      let templatesChanged = false;
      const backfilledTemplates = templates.map((tpl) => {
        const { updated, changed } = backfillRowIndications(tpl.meds, medsByName);
        if (changed) templatesChanged = true;
        return changed ? { ...tpl, meds: updated } : tpl;
      });
      if (templatesChanged) await saveRxTemplates(backfilledTemplates);

      let prescriptionsChanged = false;
      const backfilledPrescriptions = (d.prescriptions || []).map((rx) => {
        const { updated, changed } = backfillRowIndications(rx.meds, medsByName);
        if (changed) prescriptionsChanged = true;
        return changed ? { ...rx, meds: updated } : rx;
      });
      const finalData = prescriptionsChanged ? { ...d, prescriptions: backfilledPrescriptions } : d;
      // This runs on every load, including a refresh — with two accounts typically open
      // at once, that's exactly the kind of save that must go through the same
      // conflict-safe path as everything else, not a direct write straight to the
      // database. A direct write here was, in fact, one of the two real causes behind
      // patients and appointments disappearing.
      let dataToUse = finalData;
      if (prescriptionsChanged) {
        const result = await saveWithConflictRetry(d, finalData);
        if (result.ok) dataToUse = result.data;
        // On failure, fall back to finalData for THIS load — it's still reasonable data
        // to show, and this backfill is self-healing: it will simply try again next load.
      }

      setMyProfile(profile);
      setData(dataToUse);
      setClinicInfo(c);
      setStaffList(allStaff);
      setCommonMeds(meds);
      setRxTemplates(backfilledTemplates);
      setLabTemplates(labTpls);
      setDosingRules(dRules);
      setPendingRegistrations(pendingRegs);
      setScheduleNotice(notice);
      setDataLoading(false);
    })();
  }, [userId]);

  // ICD-10 reference list for the Assessment suggestion feature — a large static file (not
  // stored in Supabase), fetched once in the background so it doesn't slow down the main app
  // load. By the time anyone opens a treatment plan or certificate form, it's normally ready.
  useEffect(() => {
    if (!userId) return;
    fetch("/icd-codes.json")
      .then((res) => res.json())
      .then((list) => setIcdCodes(Array.isArray(list) ? list : []))
      .catch((e) => console.error("loading icd-codes.json failed", e));
  }, [userId]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }, []);

  // Lets a Physician/Pediatrician set or change their own signing PIN. Hashes it before it ever
  // leaves the browser and updates local state immediately so it's usable right away, without
  // needing to sign out and back in.
  const setMyPin = useCallback(async (pin) => {
    const hash = await hashPin(pin);
    await saveMyPinHash(userId, hash);
    setMyProfile((prev) => (prev ? { ...prev, pin_hash: hash } : prev));
    showToast("Signing PIN saved");
  }, [userId, showToast]);

  const persistCommonMeds = useCallback(async (next) => {
    setCommonMeds(next);
    await saveCommonMeds(next);
  }, []);

  const persistRxTemplates = useCallback(async (next) => {
    setRxTemplates(next);
    await saveRxTemplates(next);
  }, []);

  const persistLabTemplates = useCallback(async (next) => {
    setLabTemplates(next);
    await saveLabTemplates(next);
  }, []);

  const persistDosingRules = useCallback(async (next) => {
    setDosingRules(next);
    await saveDosingRules(next);
  }, []);

  function exportClinicalData() {
    const bundle = {
      exportedAt: new Date().toISOString(),
      exportedFrom: clinicInfo.name,
      commonMeds,
      rxTemplates,
      dosingRules,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `clinic-reference-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function importClinicalData(file) {
    try {
      const text = await file.text();
      const bundle = JSON.parse(text);
      if (Array.isArray(bundle.commonMeds)) await persistCommonMeds(bundle.commonMeds);
      if (Array.isArray(bundle.rxTemplates)) await persistRxTemplates(bundle.rxTemplates);
      if (Array.isArray(bundle.dosingRules)) await persistDosingRules(bundle.dosingRules);
      showToast("Reference data imported — medications, Rx Templates, and dosing rules replaced");
    } catch (e) {
      console.error("importClinicalData failed", e);
      showToast("Couldn't read that file — make sure it's an export from this app");
    }
  }

  // A full, standalone snapshot of everything in this clinic's database — every patient, every
  // prescription, every chart note, plus the medication/template/settings reference data. This
  // is meant to be saved somewhere OUTSIDE Supabase entirely (a laptop, Google Drive) so the
  // clinic has its own independent copy, separate from whatever protections Supabase itself does
  // or doesn't have on the current plan.
  function exportFullBackup() {
    const backup = {
      backupType: "alba-aniciete-full-backup",
      exportedAt: new Date().toISOString(),
      clinicName: clinicInfo.name,
      data,
      commonMeds,
      rxTemplates,
      dosingRules,
      labTemplates,
      clinicInfo,
      scheduleNotice,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeName = clinicInfo.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-+|-+$)/g, "");
    a.download = `${safeName}-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Full backup downloaded — save this file somewhere outside this app");
  }

  const persistScheduleNotice = useCallback(async (next) => {
    setScheduleNotice(next);
    await saveScheduleNotice(next);
  }, []);

  async function handleApproveRegistration(registration) {
    const dupes = findDuplicatePatients(data.patients, { name: registration.name, dob: registration.dob });
    if (dupes.length > 0) {
      const list = dupes.slice(0, 3).map((d) => `• ${d.patient.name} (${d.patient.dob || "no DOB"}) — ${d.reason}`).join("\n");
      if (!window.confirm(`Possible duplicate patient:\n${list}\n\nCreate a NEW chart anyway?\n(Cancel, then book the appointment on the existing chart.)`)) return false;
    }
    const newPatientId = await approveRegistration(registration, myProfile.name);
    if (!newPatientId) return false;
    const newPatient = {
      id: newPatientId,
      name: registration.name,
      dob: registration.dob || "",
      sex: registration.sex || "",
      contact: registration.contact || "",
      address: registration.address || "",
      guardian: registration.guardian || "",
      allergies: registration.allergies || "",
      history: [],
    };
    const newAppt = {
      id: uid("appt"),
      patientId: newPatientId,
      date: registration.appointment_date,
      time: registration.appointment_time,
      provider: "TBD",
      reason: "Online booking",
    };
    const auditEntry = {
      id: uid("audit"),
      patientId: newPatientId,
      date: new Date().toISOString(),
      provider: myProfile.name,
      action: "patient_created",
      summary: `Registered online, GCash ref ${registration.gcash_reference}`,
    };
    const nextData = {
      ...data,
      patients: [...data.patients, newPatient],
      appointments: [...data.appointments, newAppt],
      auditLog: [...(data.auditLog || []), auditEntry],
    };
    await persist(nextData);
    setPendingRegistrations((prev) => prev.filter((r) => r.id !== registration.id));
    showToast("Registration approved — patient and appointment created");
    return true;
  }

  async function handleRejectRegistration(registrationId) {
    await rejectRegistration(registrationId, myProfile.name);
    setPendingRegistrations((prev) => prev.filter((r) => r.id !== registrationId));
    showToast("Registration declined");
  }

  // See saveWithConflictRetry (top of file) for how this actually stays safe with two
  // accounts saving at once.
  const persist = useCallback(async (next) => {
    setSavingCount((c) => c + 1);
    try {
      const stale = dataRef.current;
      const result = await saveWithConflictRetry(stale, next);
      if (!result.ok) {
        showToast(
          result.reason === "conflict"
            ? "Save failed after several attempts — please try again."
            : "Couldn't save — check your connection and try again. Nothing was saved."
        );
        return false;
      }
      setData(result.data);
      return true;
    } finally {
      setSavingCount((c) => Math.max(0, c - 1));
    }
  }, []);

  const persistClinicInfo = useCallback(async (next) => {
    setClinicInfo(next);
    await saveClinicInfo(next);
  }, []);

  async function completeProfile(name, role) {
    await saveMyProfile(userId, name, role);
    const me = { id: userId, name, role };
    setMyProfile(me);
    setStaffList((prev) => [...prev.filter((p) => p.id !== userId), me]);
  }

  if (authLoading) {
    return (
      <div style={styles.centerScreen}>
        <div style={styles.loadingPulse}>Loading…</div>
      </div>
    );
  }

  if (!session) return <SignIn />;

  if (passwordRecovery) {
    return <SetNewPassword onDone={() => setPasswordRecovery(false)} />;
  }

  if (dataLoading) {
    return (
      <div style={styles.centerScreen}>
        <div style={styles.loadingPulse}>Loading clinic records…</div>
      </div>
    );
  }

  if (!myProfile) return <CompleteProfile onSave={completeProfile} />;

  const currentUser = myProfile;
  const patient = selectedPatientId
    ? data.patients.find((p) => p.id === selectedPatientId)
    : null;

  return (
    <div style={styles.app}>
      <style>{globalCss}</style>
      <Sidebar
        view={view}
        setView={(v) => {
          setView(v);
          if (v !== "patientDetail") setSelectedPatientId(null);
        }}
        currentUser={currentUser}
        onSignOut={() => supabase.auth.signOut()}
        showToast={showToast}
        pendingCount={pendingRegistrations.length}
        onSetPin={setMyPin}
      />
      <main style={styles.main}>
        <TopBar currentUser={currentUser} />
        <PulseDivider />
        <div style={styles.content}>
          {view === "dashboard" && (
            <Dashboard
              data={data}
              onGoPatients={() => setView("patients")}
              onGoSchedule={() => setView("schedule")}
              onOpenPatient={(id) => {
                setSelectedPatientId(id);
                setView("patientDetail");
              }}
            />
          )}
          {view === "schedule" && (
            <Schedule
              data={data}
              persist={persist}
              currentUser={currentUser}
              showToast={showToast}
              onOpenPatient={(id) => {
                setSelectedPatientId(id);
                setView("patientDetail");
              }}
            />
          )}
          {view === "patients" && (
            <PatientsList
              data={data}
              persist={persist}
              showToast={showToast}
              currentUser={currentUser}
              onOpenPatient={(id) => {
                setSelectedPatientId(id);
                setView("patientDetail");
              }}
            />
          )}
          {view === "patientDetail" && patient && (
            <PatientDetail
              patient={patient}
              data={data}
              persist={persist}
              currentUser={currentUser}
              showToast={showToast}
              clinicInfo={clinicInfo}
              commonMeds={commonMeds}
              rxTemplates={rxTemplates}
              labTemplates={labTemplates}
              persistLabTemplates={persistLabTemplates}
              dosingRules={dosingRules}
              icdCodes={icdCodes}
              onBack={() => {
                setSelectedPatientId(null);
                setView("patients");
              }}
            />
          )}
          {view === "rxreport" && <RxReportPage data={data} />}
          {view === "payments" && canViewPayments(currentUser) && (
            <PaymentsPage
              data={data}
              persist={persist}
              currentUser={currentUser}
              showToast={showToast}
            />
          )}
          {view === "registrations" && (
            <RegistrationsPage
              registrations={pendingRegistrations}
              onApprove={handleApproveRegistration}
              onReject={handleRejectRegistration}
            />
          )}
          {view === "medications" && (
            <MedicationsPage
              commonMeds={commonMeds}
              persistCommonMeds={persistCommonMeds}
              dosingRules={dosingRules}
              persistDosingRules={persistDosingRules}
              showToast={showToast}
              userRole={currentUser.role}
              onExportData={exportClinicalData}
              onImportData={importClinicalData}
            />
          )}
          {view === "templates" && (
            <RxTemplatesPage
              rxTemplates={rxTemplates}
              persistRxTemplates={persistRxTemplates}
              commonMeds={commonMeds}
              dosingRules={dosingRules}
              showToast={showToast}
              userRole={currentUser.role}
            />
          )}
          {view === "blankforms" && <BlankFormsPage clinicInfo={clinicInfo} />}
          {view === "staff" && (
            <StaffDirectory
              staffList={staffList}
              showToast={showToast}
              clinicInfo={clinicInfo}
              persistClinicInfo={persistClinicInfo}
              scheduleNotice={scheduleNotice}
              persistScheduleNotice={persistScheduleNotice}
              onExportBackup={exportFullBackup}
            />
          )}
        </div>
      </main>
      {isSaving && <SavingPill />}
      {toast && <div style={styles.toast}>{toast}</div>}
    </div>
  );
}

/* ---------------- Sign in (real Supabase Auth) ---------------- */
function SignIn() {
  const [mode, setMode] = useState("signin"); // "signin" | "setup" | "forgot"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [linkSent, setLinkSent] = useState(false);

  async function handleSignIn() {
    setErrorMsg("");
    if (!email.trim() || !password) return;
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setSubmitting(false);
    if (error) setErrorMsg(error.message);
  }

  // Sends the same kind of email either way — Supabase doesn't distinguish "set my first
  // password" from "I forgot it," they're both just "email me a secure link to set a password."
  // Only the on-screen wording differs, based on which link someone clicked to get here.
  async function handleSendLink() {
    setErrorMsg("");
    if (!email.trim()) { setErrorMsg("Enter your email first."); return; }
    setSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    setSubmitting(false);
    if (error) setErrorMsg(error.message);
    else setLinkSent(true);
  }

  function backToSignIn() {
    setMode("signin");
    setErrorMsg("");
    setLinkSent(false);
  }

  if (mode === "setup" || mode === "forgot") {
    return (
      <div style={styles.centerScreen}>
        <style>{globalCss}</style>
        <div style={styles.signInCard}>
          <img src="/logo-full.png" alt="Alba-Aniciete Medical Clinic" style={{ width: 180, display: "block", margin: "0 auto 14px" }} />
          <div style={{ fontSize: 15, fontWeight: 700, color: "#12312D", textAlign: "center", marginBottom: 6 }}>
            {mode === "setup" ? "Set up your password" : "Reset your password"}
          </div>
          {linkSent ? (
            <p style={{ color: "#0F5E56", fontSize: 13.5, textAlign: "center", marginTop: 12 }}>
              Check <b>{email.trim()}</b> for a link — it'll bring you back here to choose a
              password.
            </p>
          ) : (
            <>
              <p style={{ color: "#5B6B68", fontSize: 13.5, marginTop: 2, marginBottom: 18, textAlign: "center" }}>
                {mode === "setup"
                  ? "Your clinic admin has already created your login — enter the same email they used, and we'll send you a link to choose your own password."
                  : "Enter your email and we'll send you a link to choose a new password."}
              </p>
              <div style={styles.label}>Email</div>
              <input
                style={styles.input}
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendLink()}
                autoFocus
              />
              {errorMsg && <div style={{ color: "#B23B3B", fontSize: 12.5, marginTop: 10 }}>{errorMsg}</div>}
              <button
                style={{ ...styles.primaryBtn, marginTop: 14, width: "100%", justifyContent: "center" }}
                onClick={handleSendLink}
                disabled={submitting}
              >
                {submitting ? "Sending…" : "Send me a link"}
              </button>
            </>
          )}
          <button onClick={backToSignIn} style={{ ...styles.linkBtn, marginTop: 16, width: "100%", justifyContent: "center" }}>
            ← Back to sign in
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.centerScreen}>
      <style>{globalCss}</style>
      <div style={styles.signInCard}>
        <img src="/logo-full.png" alt="Alba-Aniciete Medical Clinic" style={{ width: 180, display: "block", margin: "0 auto 14px" }} />
        <p style={{ color: "#5B6B68", fontSize: 13.5, marginTop: 2, marginBottom: 18, textAlign: "center" }}>
          Sign in with the email and password your clinic admin set up for you.
        </p>

        <div style={styles.label}>Email</div>
        <input
          style={styles.input}
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSignIn()}
        />
        <div style={{ ...styles.label, marginTop: 10 }}>Password</div>
        <input
          style={styles.input}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSignIn()}
        />
        {errorMsg && <div style={{ color: "#B23B3B", fontSize: 12.5, marginTop: 10 }}>{errorMsg}</div>}
        <button
          style={{ ...styles.primaryBtn, marginTop: 14, width: "100%", justifyContent: "center" }}
          onClick={handleSignIn}
          disabled={submitting}
        >
          {submitting ? "Signing in…" : "Sign in"}
        </button>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
          <button onClick={() => { setMode("setup"); setErrorMsg(""); }} style={{ ...styles.linkBtn, fontSize: 12 }}>
            First time here?
          </button>
          <button onClick={() => { setMode("forgot"); setErrorMsg(""); }} style={{ ...styles.linkBtn, fontSize: 12 }}>
            Forgot password?
          </button>
        </div>
        <p style={{ color: "#8A9793", fontSize: 11.5, marginTop: 14 }}>
          No login yet at all? Ask your clinic admin to create one in the Supabase dashboard —
          then use "First time here?" above to set your own password.
        </p>
      </div>
    </div>
  );
}

// Shown when someone arrives via the emailed "set up" or "reset" link — Supabase has already
// given them a working session at this point, all that's left is to actually choose a password.
function SetNewPassword({ onDone }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    setErrorMsg("");
    if (password.length < 6) { setErrorMsg("Password must be at least 6 characters."); return; }
    if (password !== confirmPassword) { setErrorMsg("Passwords don't match."); return; }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) setErrorMsg(error.message);
    else onDone();
  }

  return (
    <div style={styles.centerScreen}>
      <style>{globalCss}</style>
      <div style={styles.signInCard}>
        <img src="/logo-full.png" alt="Alba-Aniciete Medical Clinic" style={{ width: 180, display: "block", margin: "0 auto 14px" }} />
        <div style={{ fontSize: 15, fontWeight: 700, color: "#12312D", textAlign: "center", marginBottom: 6 }}>
          Choose your password
        </div>
        <p style={{ color: "#5B6B68", fontSize: 13.5, marginTop: 2, marginBottom: 18, textAlign: "center" }}>
          This is what you'll sign in with from now on.
        </p>
        <div style={styles.label}>New password</div>
        <input
          style={styles.input}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />
        <div style={{ ...styles.label, marginTop: 10 }}>Confirm password</div>
        <input
          style={styles.input}
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && save()}
        />
        {errorMsg && <div style={{ color: "#B23B3B", fontSize: 12.5, marginTop: 10 }}>{errorMsg}</div>}
        <button
          style={{ ...styles.primaryBtn, marginTop: 14, width: "100%", justifyContent: "center" }}
          onClick={save}
          disabled={saving}
        >
          {saving ? "Saving…" : "Save password and continue"}
        </button>
      </div>
    </div>
  );
}

/* ---------------- First-time profile setup ---------------- */
function CompleteProfile({ onSave }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("Physician");
  const [saving, setSaving] = useState(false);

  return (
    <div style={styles.centerScreen}>
      <style>{globalCss}</style>
      <div style={styles.signInCard}>
        <img src="/logo-icon.png" alt="" style={{ width: 40, height: 40, display: "block", margin: "0 auto 12px" }} />
        <div style={{ fontFamily: "Fraunces, serif", fontSize: 20, color: "#12312D", marginBottom: 6, textAlign: "center" }}>
          Welcome — one quick step
        </div>
        <p style={{ color: "#5B6B68", fontSize: 13.5, marginBottom: 18, textAlign: "center" }}>
          This is your first time signing in. How should your name appear on charts and prescriptions?
        </p>
        <div style={styles.label}>Full name</div>
        <input style={styles.input} value={name} onChange={(e) => setName(e.target.value)} />
        <div style={{ ...styles.label, marginTop: 10 }}>Role</div>
        <select style={styles.input} value={role} onChange={(e) => setRole(e.target.value)}>
          <option>Physician</option>
          <option>Pediatrician</option>
          <option>Nurse</option>
          <option>Front Desk / Admin</option>
        </select>
        <button
          style={{ ...styles.primaryBtn, marginTop: 14, width: "100%", justifyContent: "center" }}
          disabled={saving}
          onClick={async () => {
            if (!name.trim()) return;
            setSaving(true);
            await onSave(name.trim(), role);
            setSaving(false);
          }}
        >
          {saving ? "Saving…" : "Continue"}
        </button>
      </div>
    </div>
  );
}
/* ---------------- Sidebar ---------------- */
function Sidebar({ view, setView, currentUser, onSignOut, showToast, pendingCount, onSetPin }) {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showPinSetup, setShowPinSetup] = useState(false);
  const items = [
    { key: "dashboard", label: "Dashboard", icon: Home },
    { key: "schedule", label: "Schedule", icon: CalendarDays },
    { key: "patients", label: "Patients", icon: Users },
    ...(canViewPayments(currentUser) ? [{ key: "payments", label: "Payments", icon: Wallet }] : []),
    { key: "registrations", label: "Registrations", icon: Inbox, badge: pendingCount },
    { key: "medications", label: "Medications", icon: Pill },
    { key: "templates", label: "Rx Templates", icon: Layers },
    { key: "rxreport", label: "Rx Report", icon: FileText },
    { key: "blankforms", label: "Blank Forms", icon: ClipboardList },
    { key: "staff", label: "Staff", icon: UserRound },
  ];
  return (
    <aside style={styles.sidebar}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "20px 18px 16px" }}>
        <img src="/logo-icon.png" alt="" style={{ width: 26, height: 26, flexShrink: 0 }} />
        <span style={{ fontFamily: "Fraunces, serif", fontSize: 16, color: "#EAF3F1", lineHeight: 1.15 }}>
          AAMC-Tiaong
        </span>
      </div>
      <nav style={{ display: "flex", flexDirection: "column", gap: 2, padding: "0 10px" }}>
        {items.map(({ key, label, icon: Icon, badge }) => (
          <button
            key={key}
            onClick={() => setView(key)}
            style={{
              ...styles.navBtn,
              ...(view === key ? styles.navBtnActive : {}),
            }}
          >
            <Icon size={17} />
            <span style={{ flex: 1 }}>{label}</span>
            {!!badge && <span style={styles.navBadge}>{badge}</span>}
          </button>
        ))}
      </nav>
      <div style={{ marginTop: "auto", padding: 14, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ fontSize: 12.5, color: "#B9CBC8" }}>{currentUser.name}</div>
        <div style={{ fontSize: 11, color: "#7E948F", marginBottom: 8 }}>{currentUser.role}</div>
        {canSignDocuments(currentUser.role) && (
          <button onClick={() => setShowPinSetup(true)} style={{ ...styles.signOutBtn, marginBottom: 6 }}>
            <Check size={14} /> {currentUser.pin_hash ? "Change signing PIN" : "Set signing PIN"}
          </button>
        )}
        <button onClick={() => setShowChangePassword(true)} style={{ ...styles.signOutBtn, marginBottom: 6 }}>
          <Lock size={14} /> Change password
        </button>
        <button onClick={onSignOut} style={styles.signOutBtn}>
          <LogOut size={14} /> Sign out
        </button>
      </div>
      {showChangePassword && (
        <ChangePasswordModal onClose={() => setShowChangePassword(false)} showToast={showToast} />
      )}
      {showPinSetup && (
        <PinSetupModal
          hasPinSet={!!currentUser.pin_hash}
          onClose={() => setShowPinSetup(false)}
          onSave={onSetPin}
        />
      )}
    </aside>
  );
}

function ChangePasswordModal({ onClose, showToast }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    setErrorMsg("");
    if (newPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords don't match.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSaving(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    showToast("Password updated");
    onClose();
  }

  return (
    <Modal title="Change password" onClose={onClose}>
      <div style={{ fontSize: 12.5, color: "#5B6B68", marginBottom: 14 }}>
        Set a new password for your own login. This replaces whatever password was assigned when
        your account was created.
      </div>
      <Field label="New password">
        <input
          type="password"
          style={styles.input}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          autoComplete="new-password"
        />
      </Field>
      <div style={{ height: 10 }} />
      <Field label="Confirm new password">
        <input
          type="password"
          style={styles.input}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
          onKeyDown={(e) => e.key === "Enter" && save()}
        />
      </Field>
      {errorMsg && <div style={{ color: "#B23B3B", fontSize: 12.5, marginTop: 10 }}>{errorMsg}</div>}
      <button
        style={{ ...styles.primaryBtn, justifyContent: "center", width: "100%", marginTop: 14 }}
        onClick={save}
        disabled={saving}
      >
        {saving ? "Saving…" : "Save new password"}
      </button>
    </Modal>
  );
}

// Lets a Physician/Pediatrician set or change the 4-digit PIN they use to electronically sign
// prescriptions, certificates, and lab requests. Separate from their account password by design
// — this is a fast, low-friction confirmation for a routine action, not account security itself.
function PinSetupModal({ hasPinSet, onClose, onSave }) {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    setErrorMsg("");
    if (pin.length !== 4) {
      setErrorMsg("PIN must be exactly 4 digits.");
      return;
    }
    if (pin !== confirmPin) {
      setErrorMsg("PINs don't match.");
      return;
    }
    setSaving(true);
    await onSave(pin);
    setSaving(false);
    onClose();
  }

  return (
    <Modal title={hasPinSet ? "Change signing PIN" : "Set signing PIN"} onClose={onClose}>
      <div style={{ fontSize: 12.5, color: "#5B6B68", marginBottom: 14, lineHeight: 1.6 }}>
        This PIN is what you'll enter to electronically sign a prescription, certificate, or lab
        request — separate from your login password, and quick to type between patients. Since
        it's only 4 digits, it's meant for fast confirmation, not as strong a safeguard as your
        actual password.
      </div>
      <Field label="New 4-digit PIN">
        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          style={{ ...styles.input, fontSize: 20, letterSpacing: 8, textAlign: "center" }}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
          placeholder="••••"
        />
      </Field>
      <div style={{ height: 10 }} />
      <Field label="Confirm new PIN">
        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          style={{ ...styles.input, fontSize: 20, letterSpacing: 8, textAlign: "center" }}
          value={confirmPin}
          onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
          placeholder="••••"
          onKeyDown={(e) => e.key === "Enter" && save()}
        />
      </Field>
      {errorMsg && <div style={{ color: "#B23B3B", fontSize: 12.5, marginTop: 10 }}>{errorMsg}</div>}
      <button
        style={{ ...styles.primaryBtn, justifyContent: "center", width: "100%", marginTop: 14 }}
        onClick={save}
        disabled={saving || pin.length !== 4}
      >
        {saving ? "Saving…" : "Save PIN"}
      </button>
    </Modal>
  );
}

function TopBar({ currentUser }) {
  const today = new Date();
  return (
    <div style={styles.topBar}>
      <div style={{ fontFamily: "Fraunces, serif", fontSize: 20, color: "#12312D" }}>
        Adult &amp; Pediatric Care
      </div>
      <div style={{ fontSize: 12.5, color: "#5B6B68", fontFamily: "IBM Plex Mono, monospace" }}>
        {today.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
      </div>
    </div>
  );
}

/* ---------------- Dashboard ---------------- */
function Dashboard({ data, onGoPatients, onGoSchedule, onOpenPatient }) {
  const todayStr = new Date().toDateString();
  const todaysAppts = data.appointments
    .filter((a) => new Date(a.date).toDateString() === todayStr)
    .sort((a, b) => a.time.localeCompare(b.time));

  const pedsCount = data.patients.filter((p) => (calcAge(p.dob) ?? 99) < 18).length;
  const adultCount = data.patients.length - pedsCount;

  return (
    <div>
      <div style={styles.statRow}>
        <StatCard label="Total patients" value={data.patients.length} icon={Users} onClick={onGoPatients} />
        <StatCard label="Pediatric" value={pedsCount} icon={Baby} accent="#C97A2B" />
        <StatCard label="Adult" value={adultCount} icon={UserRound} accent="#0F5E56" />
        <StatCard label="Today's visits" value={todaysAppts.length} icon={CalendarDays} onClick={onGoSchedule} />
      </div>

      <SectionCard title="Today's schedule">
        {todaysAppts.length === 0 ? (
          <EmptyState text="No visits scheduled for today." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {todaysAppts.map((a) => {
              const p = data.patients.find((pt) => pt.id === a.patientId);
              return (
                <div key={a.id} style={styles.apptRow} onClick={() => p && onOpenPatient(p.id)}>
                  <span style={styles.mono}>{a.time}</span>
                  <span style={{ flex: 1 }}>{p ? p.name : "Unknown patient"}</span>
                  <span style={styles.pill}>{a.reason || "Visit"}</span>
                  <span style={{ ...styles.pill, background: "#EAF3F1", color: "#0F5E56" }}>{a.provider}</span>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, accent = "#0F5E56", onClick }) {
  return (
    <div style={{ ...styles.statCard, cursor: onClick ? "pointer" : "default" }} onClick={onClick}>
      <div style={{ ...styles.statIconWrap, background: accent + "18", color: accent }}>
        <Icon size={18} />
      </div>
      <div>
        <div style={{ fontSize: 22, fontFamily: "IBM Plex Mono, monospace", color: "#12312D" }}>{value}</div>
        <div style={{ fontSize: 12, color: "#5B6B68" }}>{label}</div>
      </div>
    </div>
  );
}

function SectionCard({ title, action, children }) {
  return (
    <div style={styles.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#12312D" }}>{title}</div>
        {action}
      </div>
      {children}
    </div>
  );
}

function EmptyState({ text }) {
  return <div style={{ color: "#8A9793", fontSize: 13, padding: "14px 0" }}>{text}</div>;
}

/* ---------------- Schedule status icons ---------------- */
// Small at-a-glance badges on each schedule row: grey until it applies, colored once it does.
function localDateOfISO(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return (iso || "").slice(0, 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const STATUS_ICONS = [
  { key: "rx", title: "Prescription issued", bg: "#E8EEF9", fg: "#2B4A8B" },
  { key: "mask", title: "Face mask bought", bg: "#EDE9F7", fg: "#5B3FA0" },
  { key: "mc", title: "MC paid", bg: "#FBF1DF", fg: "#8A5A12" },
  { key: "consult", title: "Consult paid", bg: "#EAF3F1", fg: "#0F5E56" },
  { key: "meds", title: "Medications paid", bg: "#E3F1FB", fg: "#1A5FA8" },
];
function StatusGlyph({ kind }) {
  if (kind === "rx") return <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: -0.2 }}>Rx</span>;
  if (kind === "mc") return <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: -0.2 }}>MC</span>;
  if (kind === "consult") return <span style={{ fontSize: 13, fontWeight: 800, fontFamily: "Georgia, serif" }}>₱</span>;
  if (kind === "meds") return <Pill size={14} />;
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9c0-1 1-2 2-2h14c1 0 2 1 2 2v3c0 3-2 5-5 5h-1l-1 1h-2l-1-1H8c-3 0-5-2-5-5V9z" />
      <path d="M3 10H1M21 10h2M8 12h8" />
    </svg>
  );
}
function StatusIcons({ flags, showPayments = true }) {
  return (
    <span style={{ display: "inline-flex", gap: 5, marginRight: 6 }}>
      {STATUS_ICONS.filter((ic) => showPayments || ic.key === "rx").map((ic) => {
        const on = !!flags[ic.key];
        return (
          <span
            key={ic.key}
            title={`${ic.title}${on ? "" : " — not yet"}`}
            style={{
              width: 24, height: 24, borderRadius: 7, display: "inline-flex", alignItems: "center", justifyContent: "center",
              border: on ? "1px solid transparent" : "1px solid #E1E7E5",
              background: on ? ic.bg : "#F7F8F7", color: on ? ic.fg : "#C3CCCA",
            }}
          >
            <StatusGlyph kind={ic.key} />
          </span>
        );
      })}
    </span>
  );
}
function statusFlagsFor(appt, data) {
  // Counts a payment taken that day OR one taken in advance for this visit date.
  const pay = (data.payments || []).filter((p) => p.patientId === appt.patientId && (p.date === appt.date || (p.advance && p.advanceFor === appt.date)));
  const hasRx = (data.prescriptions || []).some((r) => r.patientId === appt.patientId && localDateOfISO(r.date) === appt.date);
  return {
    rx: hasRx,
    mask: pay.some((p) => Number(p.masks) > 0),
    mc: pay.some((p) => Number(p.mc) > 0),
    consult: pay.some((p) => Number(p.consultAmt) > 0),
    meds: pay.some((p) => Number(p.medsAmt) > 0),
  };
}

/* ---------------- Schedule ---------------- */
function Schedule({ data, persist, currentUser, showToast, onOpenPatient }) {
  const [showForm, setShowForm] = useState(false);
  // Local date, not UTC: toISOString() is UTC, which in Manila is still "yesterday" until 8 AM.
  const [dateFilter, setDateFilter] = useState(todayLocalISO);

  const dayAppts = data.appointments
    .filter((a) => a.date === dateFilter)
    .sort((a, b) => a.time.localeCompare(b.time));

  async function addAppt(appt) {
    const next = { ...data, appointments: [...data.appointments, { ...appt, id: uid("appt") }] };
    await persist(next);
    showToast("Appointment scheduled");
    setShowForm(false);
  }

  async function removeAppt(id) {
    const next = { ...data, appointments: data.appointments.filter((a) => a.id !== id) };
    await persist(next);
  }

  return (
    <div>
      <div style={styles.pageHeader}>
        <h2 style={styles.h2}>Schedule</h2>
        <button style={styles.primaryBtn} onClick={() => setShowForm(true)}>
          <Plus size={15} /> New appointment
        </button>
      </div>

      <div style={{ marginBottom: 14 }}>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          style={{ ...styles.input, width: 200 }}
        />
      </div>

      <SectionCard title={fmtDate(dateFilter)}>
        {dayAppts.length === 0 ? (
          <EmptyState text="No appointments on this date." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {dayAppts.map((a) => {
              const p = data.patients.find((pt) => pt.id === a.patientId);
              return (
                <div key={a.id} style={styles.apptRow}>
                  <span style={styles.mono}>{a.time}</span>
                  <span style={{ flex: 1, cursor: "pointer" }} onClick={() => p && onOpenPatient(p.id)}>
                    {p ? p.name : "Unknown patient"}
                  </span>
                  <StatusIcons flags={statusFlagsFor(a, data)} showPayments={canViewPayments(currentUser)} />
                  <span style={styles.pill}>{a.reason || "Visit"}</span>
                  <span style={{ ...styles.pill, background: "#EAF3F1", color: "#0F5E56" }}>{a.provider}</span>
                  <button style={styles.iconBtn} onClick={() => removeAppt(a.id)} aria-label="Cancel">
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {showForm && (
        <Modal onClose={() => setShowForm(false)} title="New appointment">
          <ApptForm
            patients={data.patients}
            defaultDate={dateFilter}
            defaultProvider={currentUser.name}
            onSubmit={addAppt}
          />
        </Modal>
      )}
    </div>
  );
}

// A type-to-filter patient picker, used in place of a plain <select> anywhere the
// patient list has grown too long to comfortably scroll through. Shows a short list on
// focus (so it's still browsable without typing anything), narrows as the person types,
// and on blur snaps the field's text back to whatever is actually selected — so if
// someone types a search, then clicks away without picking a suggestion, the field never
// displays something other than the real, current selection.
function PatientPicker({ patients, value, onChange }) {
  const selected = patients.find((p) => p.id === value);
  // Deliberately NOT pre-filled with the current selection's name: if it were, the
  // filter below would immediately narrow to just that one match the moment the field
  // is focused, before anyone's typed anything — which is exactly the bug this
  // replaces. Instead the current selection shows as a placeholder, and the field
  // itself stays empty and ready for a fresh search until something is actually typed.
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filtered = query.trim()
    ? patients.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8)
    : patients.slice(0, 8);

  function pickPatient(p) {
    onChange(p.id);
    setQuery("");
    setShowSuggestions(false);
  }

  function handleBlur() {
    setTimeout(() => {
      setShowSuggestions(false);
      setQuery(""); // always falls back to the placeholder, which reflects the real selection
    }, 150);
  }

  return (
    <div style={{ position: "relative" }}>
      <input
        style={styles.input}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); }}
        onFocus={() => setShowSuggestions(true)}
        onBlur={handleBlur}
        placeholder={selected ? selected.name : "Type to search patients…"}
      />
      {showSuggestions && filtered.length > 0 && (
        <div style={styles.suggestBox}>
          {filtered.map((p) => (
            <div key={p.id} style={styles.suggestItem} onMouseDown={() => pickPatient(p)}>
              {p.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ApptForm({ patients, defaultDate, defaultProvider, onSubmit }) {
  const [patientId, setPatientId] = useState(patients[0]?.id || "");
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("09:00");
  const [provider, setProvider] = useState(defaultProvider);
  const [reason, setReason] = useState("");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {patients.length === 0 ? (
        <div style={{ fontSize: 13, color: "#8A4B12" }}>Add a patient first before scheduling.</div>
      ) : (
        <>
          <Field label="Patient">
            <PatientPicker patients={patients} value={patientId} onChange={setPatientId} />
          </Field>
          <div style={{ display: "flex", gap: 10 }}>
            <Field label="Date" style={{ flex: 1 }}>
              <input type="date" style={styles.input} value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
            <Field label="Time" style={{ flex: 1 }}>
              <input type="time" style={styles.input} value={time} onChange={(e) => setTime(e.target.value)} />
            </Field>
          </div>
          <Field label="Provider">
            <input style={styles.input} value={provider} onChange={(e) => setProvider(e.target.value)} />
          </Field>
          <Field label="Reason for visit">
            <input style={styles.input} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Well-child check, follow-up" />
          </Field>
          <button
            style={{ ...styles.primaryBtn, justifyContent: "center", marginTop: 6 }}
            onClick={() => onSubmit({ patientId, date, time, provider, reason })}
          >
            <Check size={15} /> Schedule
          </button>
        </>
      )}
    </div>
  );
}

/* ---------------- Patients list ---------------- */
function PatientsList({ data, persist, showToast, currentUser, onOpenPatient }) {
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showMerge, setShowMerge] = useState(false);

  const filtered = data.patients.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  async function addPatient(patient) {
    const newId = uid("pt");
    const auditEntry = { id: uid("audit"), patientId: newId, date: new Date().toISOString(), provider: currentUser.name, action: "patient_created", summary: "Patient record created" };
    const next = { ...data, patients: [...data.patients, { ...patient, id: newId, history: [] }], auditLog: [...(data.auditLog || []), auditEntry] };
    await persist(next);
    showToast("Patient added");
    setShowForm(false);
  }

  async function mergePatients(keepId, dupId) {
    const keepPatient = data.patients.find((p) => p.id === keepId);
    const dupPatient = data.patients.find((p) => p.id === dupId);
    if (!keepPatient || !dupPatient) return;

    // Keep patient's own values always win; the duplicate only fills in fields the keep
    // patient doesn't already have. Nothing on the keep record is ever overwritten.
    const filledFields = {};
    for (const field of ["dob", "sex", "contact", "address", "guardian", "allergies"]) {
      filledFields[field] = keepPatient[field] || dupPatient[field] || "";
    }
    const mergedHistory = [...(keepPatient.history || []), ...(dupPatient.history || [])]
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    const mergedPatient = { ...keepPatient, ...filledFields, history: mergedHistory };

    const patients = data.patients.filter((p) => p.id !== dupId).map((p) => (p.id === keepId ? mergedPatient : p));

    const reassign = (arr) => (arr || []).map((item) => (item.patientId === dupId ? { ...item, patientId: keepId } : item));
    const appointments = reassign(data.appointments);
    const treatmentPlans = reassign(data.treatmentPlans);
    const prescriptions = reassign(data.prescriptions);
    const certificates = reassign(data.certificates);
    const physicalExams = reassign(data.physicalExams);
    const labRequests = reassign(data.labRequests);
    const reassignedAudit = reassign(data.auditLog);

    const mergeAuditEntry = {
      id: uid("audit"),
      patientId: keepId,
      date: new Date().toISOString(),
      provider: currentUser.name,
      action: "patients_merged",
      summary: `Merged duplicate record "${dupPatient.name}" (MRN ${dupPatient.id}) into this patient`,
    };

    const next = {
      ...data,
      patients,
      appointments,
      treatmentPlans,
      prescriptions,
      certificates,
      physicalExams,
      labRequests,
      auditLog: [...reassignedAudit, mergeAuditEntry],
    };
    await persist(next);
    showToast(`Merged into ${keepPatient.name}`);
    setShowMerge(false);
  }

  return (
    <div>
      <div style={styles.pageHeader}>
        <h2 style={styles.h2}>Patients</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ ...styles.primaryBtn, background: "#fff", color: "#0F5E56", border: "1px solid #0F5E56" }} onClick={() => setShowMerge(true)}>
            Merge duplicates
          </button>
          <button style={styles.primaryBtn} onClick={() => setShowForm(true)}>
            <Plus size={15} /> Add patient
          </button>
        </div>
      </div>

      <div style={{ position: "relative", marginBottom: 14 }}>
        <Search size={15} style={{ position: "absolute", left: 12, top: 11, color: "#8A9793" }} />
        <input
          style={{ ...styles.input, paddingLeft: 34 }}
          placeholder="Search patients by name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <SectionCard title="No results">
          <EmptyState text={data.patients.length === 0 ? "No patients yet. Add the first one." : "No patients match your search."} />
        </SectionCard>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.map((p) => {
            const age = calcAge(p.dob);
            const isPeds = age !== null && age < 18;
            return (
              <div key={p.id} style={styles.patientRow} onClick={() => onOpenPatient(p.id)}>
                <div style={{ ...styles.avatarDot, background: isPeds ? "#C97A2B" : "#0F5E56" }}>
                  {isPeds ? <Baby size={14} color="#fff" /> : <UserRound size={14} color="#fff" />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: "#12312D" }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: "#5B6B68" }}>
                    {age !== null ? `${age} yrs` : "Age unknown"} · {p.sex || "—"}
                  </div>
                </div>
                {p.allergies && (
                  <span style={styles.allergyTag}>
                    <AlertTriangle size={12} /> Allergy
                  </span>
                )}
                <span style={{ ...styles.pill, fontFamily: "IBM Plex Mono, monospace" }}>{p.id}</span>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <Modal onClose={() => setShowForm(false)} title="Add patient">
          <PatientForm
            onSubmit={addPatient}
            patients={data.patients}
            onOpenExisting={(id) => { setShowForm(false); onOpenPatient(id); }}
          />
        </Modal>
      )}
      {showMerge && (
        <MergePatientsModal patients={data.patients} onMerge={mergePatients} onClose={() => setShowMerge(false)} />
      )}
    </div>
  );
}

function MergePatientsModal({ patients, onMerge, onClose }) {
  const [keepId, setKeepId] = useState("");
  const [dupId, setDupId] = useState("");
  const [merging, setMerging] = useState(false);

  const keepPatient = patients.find((p) => p.id === keepId);
  const dupPatient = patients.find((p) => p.id === dupId);
  const bothPicked = keepPatient && dupPatient && keepId !== dupId;

  const gapsFilledCount = bothPicked
    ? ["dob", "sex", "contact", "address", "guardian", "allergies"].filter((f) => !keepPatient[f] && dupPatient[f]).length
    : 0;

  async function confirmMerge() {
    setMerging(true);
    await onMerge(keepId, dupId);
    setMerging(false);
  }

  return (
    <Modal title="Merge duplicate patients" onClose={onClose}>
      <div style={{ fontSize: 12.5, color: "#5B6B68", marginBottom: 14 }}>
        Pick the record to keep and the duplicate to fold into it. Every chart note, treatment
        plan, prescription, certificate, exam, lab request, and appointment on the duplicate
        moves onto the kept record — the duplicate is then removed.
      </div>

      <Field label="Patient to keep">
        <select style={styles.input} value={keepId} onChange={(e) => setKeepId(e.target.value)}>
          <option value="">Select a patient</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id} disabled={p.id === dupId}>{p.name} — MRN {p.id}</option>
          ))}
        </select>
      </Field>
      <Field label="Duplicate to merge in (will be removed)">
        <select style={styles.input} value={dupId} onChange={(e) => setDupId(e.target.value)}>
          <option value="">Select a patient</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id} disabled={p.id === keepId}>{p.name} — MRN {p.id}</option>
          ))}
        </select>
      </Field>

      {bothPicked && (
        <>
          <div style={{ ...styles.card, background: "#F7F8F7", marginTop: 4 }}>
            <div style={{ fontSize: 12.5, color: "#12312D", lineHeight: 1.8 }}>
              <div><b>{keepPatient.name}</b> stays. Its own details are never overwritten.</div>
              <div>
                {gapsFilledCount > 0
                  ? `${gapsFilledCount} blank field${gapsFilledCount === 1 ? "" : "s"} will be filled in from ${dupPatient.name}'s record.`
                  : `No blank fields to fill in from ${dupPatient.name}'s record.`}
              </div>
              <div>
                {(dupPatient.history || []).length} chart note(s), moving to {keepPatient.name}.
              </div>
            </div>
          </div>
          <div style={{ fontSize: 11.5, color: "#B23B3B", marginTop: 10 }}>
            This can't be undone from within the app.
          </div>
          <button
            style={{ ...styles.primaryBtn, justifyContent: "center", width: "100%", marginTop: 14 }}
            onClick={confirmMerge}
            disabled={merging}
          >
            {merging ? "Merging…" : `Merge into ${keepPatient.name}`}
          </button>
        </>
      )}
    </Modal>
  );
}

function PatientForm({ onSubmit, initial, submitLabel = "Save patient", patients, excludeId, onOpenExisting }) {
  const [name, setName] = useState(initial?.name || "");
  const [dob, setDob] = useState(initial?.dob || "");
  const [sex, setSex] = useState(initial?.sex || "Female");
  const [contact, setContact] = useState(initial?.contact || "");
  const [address, setAddress] = useState(initial?.address || "");
  const [guardian, setGuardian] = useState(initial?.guardian || "");
  const [allergies, setAllergies] = useState(initial?.allergies || "");

  const age = calcAge(dob);
  const isPeds = age !== null && age < 18;
  const [dupAck, setDupAck] = useState(false);
  const dupes = patients ? findDuplicatePatients(patients, { name, dob }, excludeId) : [];
  const dupKey = dupes.map((d) => d.patient.id).join(",");
  useEffect(() => { setDupAck(false); }, [dupKey]);
  const needsAck = dupes.length > 0 && !dupAck;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <Field label="Full name">
        <input style={styles.input} value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <div style={{ display: "flex", gap: 10 }}>
        <Field label="Date of birth" style={{ flex: 1 }}>
          <input type="date" style={styles.input} value={dob} onChange={(e) => setDob(e.target.value)} />
        </Field>
        <Field label="Sex" style={{ flex: 1 }}>
          <select style={styles.input} value={sex} onChange={(e) => setSex(e.target.value)}>
            <option>Female</option>
            <option>Male</option>
          </select>
        </Field>
      </div>
      {age !== null && (
        <div style={{ fontSize: 12, color: isPeds ? "#C97A2B" : "#0F5E56" }}>
          {age} years old · classified as {isPeds ? "Pediatric" : "Adult"}
        </div>
      )}
      {isPeds && (
        <Field label="Parent / guardian">
          <input style={styles.input} value={guardian} onChange={(e) => setGuardian(e.target.value)} />
        </Field>
      )}
      <Field label="Contact number">
        <input style={styles.input} value={contact} onChange={(e) => setContact(e.target.value)} />
      </Field>
      <Field label="Address">
        <input style={styles.input} value={address} onChange={(e) => setAddress(e.target.value)} />
      </Field>
      <Field label="Known allergies">
        <input style={styles.input} value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="None known, or list allergen(s)" />
      </Field>
      {dupes.length > 0 && (
        <div style={{ border: "1px solid #E0A33B", background: "#FFF6E3", borderRadius: 8, padding: 10, fontSize: 13, color: "#6B4A0B" }}>
          <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <AlertTriangle size={14} /> Possible duplicate patient
          </div>
          {dupes.slice(0, 4).map((d) => (
            <div key={d.patient.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", borderTop: "1px solid #F0DDB0" }}>
              <div style={{ flex: 1 }}>
                <b>{d.patient.name}</b> · {d.patient.dob || "no DOB"}{calcAge(d.patient.dob) !== null ? ` (${calcAge(d.patient.dob)} yrs)` : ""} · {d.patient.id}
                <div style={{ fontSize: 11, opacity: 0.85 }}>{d.level === "exact" ? "Likely the same person" : "Possible match"} — {d.reason}</div>
              </div>
              {onOpenExisting && (
                <button type="button" style={{ ...styles.pill, cursor: "pointer", border: "1px solid #C98A1B" }} onClick={() => onOpenExisting(d.patient.id)}>
                  Open chart
                </button>
              )}
            </div>
          ))}
          <div style={{ fontSize: 12, marginTop: 6 }}>Check the existing chart first to avoid splitting a patient's records.</div>
        </div>
      )}
      <button
        style={{ ...styles.primaryBtn, justifyContent: "center", marginTop: 6, ...(needsAck ? { background: "#B7791F" } : {}) }}
        onClick={() => {
          if (!name.trim()) return;
          if (needsAck) { setDupAck(true); return; }
          onSubmit({ name: name.trim(), dob, sex, contact, address, guardian, allergies });
        }}
      >
        <Check size={15} /> {needsAck ? "This is a different person — continue" : submitLabel}
      </button>
    </div>
  );
}

/* ---------------- Patient detail ---------------- */
const PATIENT_EDITABLE_FIELDS = [
  { key: "name", label: "Name" },
  { key: "dob", label: "Date of birth" },
  { key: "sex", label: "Sex" },
  { key: "contact", label: "Contact number" },
  { key: "address", label: "Address" },
  { key: "guardian", label: "Guardian" },
  { key: "allergies", label: "Allergies" },
];

function PatientDetail({ patient, data, persist, currentUser, showToast, clinicInfo, commonMeds, rxTemplates, labTemplates, persistLabTemplates, dosingRules, icdCodes, onBack }) {
  const [tab, setTab] = useState("chart");
  const [formsJumpTo, setFormsJumpTo] = useState(null); // lets "Order Labs" (in Treatment Plans) open Forms straight to the lab request
  const [showEditPatient, setShowEditPatient] = useState(false);
  const age = calcAge(patient.dob);
  const isPeds = age !== null && age < 18;

  const plans = data.treatmentPlans.filter((t) => t.patientId === patient.id).sort((a, b) => b.date.localeCompare(a.date));
  const rx = data.prescriptions.filter((r) => r.patientId === patient.id).sort((a, b) => b.date.localeCompare(a.date));
  const certs = (data.certificates || []).filter((c) => c.patientId === patient.id).sort((a, b) => b.date.localeCompare(a.date));
  const exams = (data.physicalExams || []).filter((e) => e.patientId === patient.id).sort((a, b) => b.date.localeCompare(a.date));
  const labRequests = (data.labRequests || []).filter((l) => l.patientId === patient.id).sort((a, b) => b.date.localeCompare(a.date));
  const auditLog = (data.auditLog || []).filter((a) => a.patientId === patient.id).sort((a, b) => b.date.localeCompare(a.date));
  const history = patient.history || [];

  function goOrderLabs() {
    setFormsJumpTo("labs");
    setTab("forms");
  }

  // Every add-action writes its normal record AND a matching audit entry, in the same save.
  function withAudit(dataNext, action, summary) {
    const entry = { id: uid("audit"), patientId: patient.id, date: new Date().toISOString(), provider: currentUser.name, action, summary };
    return { ...dataNext, auditLog: [...(data.auditLog || []), entry] };
  }

  async function addNote(note) {
    const patients = data.patients.map((p) =>
      p.id === patient.id
        ? { ...p, history: [{ ...note, id: uid("note"), date: new Date().toISOString(), provider: currentUser.name }, ...(p.history || [])] }
        : p
    );
    const ok = await persist(withAudit({ ...data, patients }, "chart_note_added", "Added a chart note"));
    if (ok) showToast("Chart note added");
    return ok;
  }

  async function editNote(noteId, updates) {
    const patients = data.patients.map((p) =>
      p.id === patient.id
        ? { ...p, history: (p.history || []).map((h) => (h.id === noteId ? { ...h, ...updates } : h)) }
        : p
    );
    const ok = await persist(withAudit({ ...data, patients }, "chart_note_edited", "Edited a chart note"));
    if (ok) showToast("Chart note updated");
    return ok;
  }

  async function addPlan(plan) {
    const treatmentPlans = [...data.treatmentPlans, { ...plan, id: uid("plan"), patientId: patient.id, date: new Date().toISOString(), provider: currentUser.name }];
    const ok = await persist(withAudit({ ...data, treatmentPlans }, "treatment_plan_added", plan.assessment ? `Treatment plan: ${plan.assessment}` : "Added a treatment plan"));
    if (ok) showToast("Treatment plan saved");
    return ok;
  }

  async function editPlan(planId, updates) {
    const treatmentPlans = data.treatmentPlans.map((t) => (t.id === planId ? { ...t, ...updates } : t));
    const ok = await persist(withAudit({ ...data, treatmentPlans }, "treatment_plan_edited", updates.assessment ? `Treatment plan edited: ${updates.assessment}` : "Edited a treatment plan"));
    if (ok) showToast("Treatment plan updated");
    return ok;
  }

  async function addRx(rxData) {
    const rxDate = new Date().toISOString();
    const prescriptions = [...data.prescriptions, { ...rxData, id: uid("rx"), patientId: patient.id, date: rxDate, provider: currentUser.name }];
    const { treatmentPlans, matched } = appendToSameDayPlan(data.treatmentPlans, patient.id, rxDate, formatMedsSection(rxData.meds));
    const ok = await persist(withAudit({ ...data, prescriptions, treatmentPlans }, "prescription_created", `Prescription (${rxData.meds.length} medication${rxData.meds.length === 1 ? "" : "s"})`));
    if (ok) showToast(matched ? "Prescription created — added to today's treatment plan" : "Prescription created");
    return ok;
  }

  async function editRx(rxId, updates) {
    const existing = data.prescriptions.find((r) => r.id === rxId);
    // Editing clears any prior electronic signature — it was a confirmation of the OLD content,
    // which no longer applies once the medications change. Re-signing after an edit is required.
    const prescriptions = data.prescriptions.map((r) => (r.id === rxId ? { ...r, ...updates, signedBy: null, signedAt: null } : r));
    const { treatmentPlans, matched } = appendToSameDayPlan(data.treatmentPlans, patient.id, existing && existing.date, formatMedsSection(updates.meds));
    const ok = await persist(withAudit({ ...data, prescriptions, treatmentPlans }, "prescription_edited", `Edited a prescription (${updates.meds.length} medication${updates.meds.length === 1 ? "" : "s"})`));
    if (ok) showToast(matched ? "Prescription updated — added to that day's treatment plan" : "Prescription updated");
    return ok;
  }

  async function addCertificate(certData) {
    const certificates = [...(data.certificates || []), { ...certData, id: uid("cert"), patientId: patient.id, date: new Date().toISOString(), provider: currentUser.name }];
    const ok = await persist(withAudit({ ...data, certificates }, "certificate_created", "Issued a medical certificate"));
    if (ok) showToast("Medical certificate created");
    return ok;
  }

  async function addExam(examData) {
    const physicalExams = [...(data.physicalExams || []), { ...examData, id: uid("exam"), patientId: patient.id, date: new Date().toISOString(), provider: currentUser.name }];
    const ok = await persist(withAudit({ ...data, physicalExams }, "physical_exam_saved", "Saved a physical exam report"));
    if (ok) showToast("Physical exam report saved");
    return ok;
  }

  async function addLabRequest(labData) {
    const labDate = new Date().toISOString();
    const labRequests = [...(data.labRequests || []), { ...labData, id: uid("lab"), patientId: patient.id, date: labDate, provider: currentUser.name }];
    const count = labData.tests.length + labData.details.length;
    const { treatmentPlans, matched } = appendToSameDayPlan(data.treatmentPlans, patient.id, labDate, formatLabsSection(labData));
    const ok = await persist(withAudit({ ...data, labRequests, treatmentPlans }, "lab_request_created", `Lab/diagnostic request (${count} item${count === 1 ? "" : "s"})`));
    if (ok) showToast(matched ? "Lab request saved — added to today's treatment plan" : "Lab & diagnostic request saved");
    return ok;
  }

  async function editLabRequest(labId, updates) {
    const existing = (data.labRequests || []).find((l) => l.id === labId);
    // Same reasoning as editRx — an edit invalidates any prior signature on this document.
    const labRequests = (data.labRequests || []).map((l) => (l.id === labId ? { ...l, ...updates, signedBy: null, signedAt: null } : l));
    const count = updates.tests.length + updates.details.length;
    const { treatmentPlans, matched } = appendToSameDayPlan(data.treatmentPlans, patient.id, existing && existing.date, formatLabsSection(updates));
    const ok = await persist(withAudit({ ...data, labRequests, treatmentPlans }, "lab_request_edited", `Edited a lab/diagnostic request (${count} item${count === 1 ? "" : "s"})`));
    if (ok) showToast(matched ? "Lab request updated — added to that day's treatment plan" : "Lab request updated");
    return ok;
  }

  // Electronically signs a prescription, certificate, or lab request — only reachable by
  // Physician/Pediatrician roles (enforced again here, not just in the UI, since this function
  // is the one that actually writes the signature). Verifies the entered PIN against the
  // signed-in physician's own stored hash; never against anyone else's.
  async function signDocument(docType, docId, pin) {
    if (!canSignDocuments(currentUser.role)) return { ok: false, reason: "not-a-signer" };
    if (!currentUser.pin_hash) return { ok: false, reason: "no-pin" };
    const enteredHash = await hashPin(pin);
    if (enteredHash !== currentUser.pin_hash) return { ok: false, reason: "wrong-pin" };
    const signedBy = currentUser.name;
    const signedAt = new Date().toISOString();
    const list = (data[docType] || []).map((item) => (item.id === docId ? { ...item, signedBy, signedAt } : item));
    await persist(withAudit({ ...data, [docType]: list }, `${docType}_signed`, `Electronically signed by ${signedBy}`));
    showToast(`Signed by ${signedBy}`);
    return { ok: true };
  }

  async function updatePatientInfo(updated) {
    const changed = PATIENT_EDITABLE_FIELDS
      .map(({ key, label }) => ({ key, label, from: patient[key] || "", to: updated[key] || "" }))
      .filter((c) => c.from !== c.to);
    if (changed.length === 0) {
      setShowEditPatient(false);
      return;
    }
    const patients = data.patients.map((p) => (p.id === patient.id ? { ...p, ...updated } : p));
    const summary = `Updated ${changed.map((c) => c.label).join(", ")}`;
    await persist(withAudit({ ...data, patients }, "patient_updated", summary));
    showToast("Patient info updated");
    setShowEditPatient(false);
  }

  return (
    <div>
      <button onClick={onBack} style={styles.backBtn}>
        <ChevronLeft size={16} /> All patients
      </button>

      <div style={styles.patientHeader}>
        <div style={{ ...styles.avatarDot, width: 44, height: 44, background: isPeds ? "#C97A2B" : "#0F5E56" }}>
          {isPeds ? <Baby size={20} color="#fff" /> : <UserRound size={20} color="#fff" />}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: "#12312D" }}>{patient.name}</div>
          <div style={{ fontSize: 12.5, color: "#5B6B68" }}>
            {age !== null ? `${age} yrs` : "Age unknown"} · {patient.sex} · MRN <span style={styles.mono}>{patient.id}</span>
            {patient.guardian ? ` · Guardian: ${patient.guardian}` : ""}
          </div>
        </div>
        {patient.allergies && (
          <span style={styles.allergyTag}>
            <AlertTriangle size={13} /> {patient.allergies}
          </span>
        )}
        <button style={styles.linkBtn} onClick={() => setShowEditPatient(true)}><Pencil size={13} /> Edit</button>
      </div>

      {showEditPatient && (
        <Modal title="Edit patient info" onClose={() => setShowEditPatient(false)}>
          <PatientForm initial={patient} onSubmit={updatePatientInfo} submitLabel="Save changes" patients={data.patients} excludeId={patient.id} />
        </Modal>
      )}

      <div style={styles.tabRow}>
        {[
          { key: "chart", label: "Chart", icon: FileText },
          { key: "plans", label: "Treatment plans", icon: Stethoscope },
          { key: "rx", label: "Prescriptions", icon: Pill },
          { key: "forms", label: "Forms", icon: ClipboardList },
          { key: "visitHistory", label: "Visit History", icon: CalendarDays },
          { key: "activity", label: "Activity log", icon: Clock },
        ].map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)} style={{ ...styles.tabBtn, ...(tab === key ? styles.tabBtnActive : {}) }}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {tab === "chart" && <ChartTab history={history} onAddNote={addNote} onEditNote={editNote} />}
      {tab === "plans" && <PlansTab plans={plans} onAddPlan={addPlan} onEditPlan={editPlan} onOrderLabs={goOrderLabs} history={history} rx={rx} labRequests={labRequests} icdCodes={icdCodes} />}
      {tab === "rx" && <RxTab rx={rx} onAddRx={addRx} onEditRx={editRx} isPeds={isPeds} patient={patient} clinicInfo={clinicInfo} provider={currentUser.name} commonMeds={commonMeds} rxTemplates={rxTemplates} history={history} dosingRules={dosingRules} userRole={currentUser.role} onSignDocument={signDocument} hasPinSet={!!currentUser.pin_hash} />}
      {tab === "forms" && (
        <FormsTab
          certs={certs}
          exams={exams}
          labRequests={labRequests}
          onAddCertificate={addCertificate}
          onAddExam={addExam}
          patient={patient}
          clinicInfo={clinicInfo}
          provider={currentUser.name}
          onAddLabRequest={addLabRequest}
          onEditLabRequest={editLabRequest}
          labTemplates={labTemplates}
          persistLabTemplates={persistLabTemplates}
          showToast={showToast}
          jumpTo={formsJumpTo}
          onJumped={() => setFormsJumpTo(null)}
          plans={plans}
          userRole={currentUser.role}
          icdCodes={icdCodes}
          onSignDocument={signDocument}
          hasPinSet={!!currentUser.pin_hash}
        />
      )}
      {tab === "visitHistory" && <VisitHistoryTab history={history} plans={plans} rx={rx} certs={certs} exams={exams} labRequests={labRequests} />}
      {tab === "activity" && <ActivityLogTab auditLog={auditLog} />}
    </div>
  );
}

// Groups everything on record for a patient — chart notes, treatment plans, prescriptions,
// certificates, exams, and lab requests — by the calendar day they happened on, so a whole
// visit's worth of activity can be reviewed in one place instead of hunting across tabs.
function VisitHistoryTab({ history, plans, rx, certs, exams, labRequests }) {
  const dateSet = new Set();
  const addDates = (arr) => (arr || []).forEach((item) => item.date && dateSet.add(item.date.slice(0, 10)));
  addDates(history); addDates(plans); addDates(rx); addDates(certs); addDates(exams); addDates(labRequests);
  const days = Array.from(dateSet).sort((a, b) => b.localeCompare(a));
  const byDay = (arr, day) => (arr || []).filter((item) => item.date && item.date.slice(0, 10) === day);

  return (
    <div>
      <SectionCard title="Visit history">
        {days.length === 0 ? (
          <EmptyState text="No visits recorded yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {days.map((day) => {
              const dayNotes = byDay(history, day);
              const dayPlans = byDay(plans, day);
              const dayRx = byDay(rx, day);
              const dayCerts = byDay(certs, day);
              const dayExams = byDay(exams, day);
              const dayLabs = byDay(labRequests, day);
              return (
                <div key={day} style={styles.card}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: "#12312D", marginBottom: 12, fontFamily: "Fraunces, serif" }}>
                    {fmtDate(day)}
                  </div>

                  {dayNotes.length > 0 && (
                    <VisitSection title="Chart notes">
                      {dayNotes.map((h) => {
                        const vitalsLine = [
                          h.weight ? `Wt ${h.weight}` : "",
                          h.bp ? `BP ${h.bp}` : "",
                          h.heartRate ? `HR ${h.heartRate}` : "",
                          h.temp ? `Temp ${h.temp}` : "",
                        ].filter(Boolean).join(" · ");
                        return (
                          <div key={h.id} style={{ marginBottom: 8 }}>
                            <div style={{ fontSize: 11.5, color: "#5B6B68" }}>{fmtDateTime(h.date)} · {h.provider}</div>
                            {vitalsLine && <div style={{ ...styles.mono, fontSize: 12, color: "#0F5E56" }}>{vitalsLine}</div>}
                            <div style={{ fontSize: 13.5, color: "#2A3B38" }}>{h.note}</div>
                          </div>
                        );
                      })}
                    </VisitSection>
                  )}

                  {dayPlans.length > 0 && (
                    <VisitSection title="Treatment plan">
                      {dayPlans.map((p) => (
                        <div key={p.id} style={{ marginBottom: 8 }}>
                          <div style={{ fontSize: 11.5, color: "#5B6B68", marginBottom: 3 }}>{p.provider}</div>
                          {p.subjective && <SoapLine label="S" text={p.subjective} />}
                          {p.objective && <SoapLine label="O" text={p.objective} />}
                          {(p.assessment || p.diagnosis) && <SoapLine label="A" text={p.assessment || p.diagnosis} bold />}
                          {p.plan && <SoapLine label="P" text={p.plan} />}
                          {p.followUp && <div style={{ fontSize: 12, color: "#5B6B68", marginTop: 4 }}>Follow-up: {p.followUp}</div>}
                        </div>
                      ))}
                    </VisitSection>
                  )}

                  {dayRx.length > 0 && (
                    <VisitSection title="Prescriptions">
                      {dayRx.map((r) => (
                        <div key={r.id} style={{ marginBottom: 8 }}>
                          <div style={{ fontSize: 11.5, color: "#5B6B68", marginBottom: 2 }}>{r.provider}</div>
                          {r.meds.map((m, i) => (
                            <div key={i} style={{ fontSize: 13.5, color: "#2A3B38" }}>
                              {m.qty ? `[${m.qty}] ` : ""}{m.name}{m.indication ? ` (${m.indication})` : ""} — AM {m.am || "0"} · NN {m.nn || "0"} · PM {m.pm || "0"}{m.remarks ? ` — ${m.remarks}` : ""}
                            </div>
                          ))}
                        </div>
                      ))}
                    </VisitSection>
                  )}

                  {dayLabs.length > 0 && (
                    <VisitSection title="Lab & diagnostic requests">
                      {dayLabs.map((l) => (
                        <div key={l.id} style={{ fontSize: 13.5, color: "#2A3B38", marginBottom: 6 }}>
                          {[...l.tests, ...l.details.map((d) => (d.detail ? `${d.label}: ${d.detail}` : d.label))].join(", ")}
                        </div>
                      ))}
                    </VisitSection>
                  )}

                  {dayCerts.length > 0 && (
                    <VisitSection title="Medical certificates">
                      {dayCerts.map((c) => (
                        <div key={c.id} style={{ fontSize: 13.5, color: "#2A3B38", marginBottom: 6 }}>
                          {c.reason && <div><b>For:</b> {c.reason}</div>}
                          {c.assessment && <div><b>Assessment:</b> {c.assessment}</div>}
                          {c.recommendation && <div><b>Recommendation:</b> {c.recommendation}</div>}
                        </div>
                      ))}
                    </VisitSection>
                  )}

                  {dayExams.length > 0 && (
                    <VisitSection title="Physical exam">
                      {dayExams.map((e) => (
                        <div key={e.id} style={{ fontSize: 13.5, color: "#2A3B38", marginBottom: 6 }}>
                          {e.classification || "Physical exam completed"} — see Forms tab for the full report
                        </div>
                      ))}
                    </VisitSection>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function VisitSection({ title, children }) {
  return (
    <div style={{ marginBottom: 12, paddingBottom: 12, borderBottom: "1px solid #EDF1F0" }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: "#0F5E56", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 6 }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function ActivityLogTab({ auditLog }) {
  return (
    <div>
      <div style={{ fontSize: 12.5, color: "#5B6B68", margin: "0 0 14px" }}>
        A running record of who did what on this chart, and when — added automatically, can't be edited or deleted. Shows the last 60 days; older activity is kept in the archive.
      </div>
      <SectionCard title={`Activity (${auditLog.length})`}>
        {auditLog.length === 0 ? (
          <EmptyState text="No activity recorded yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {auditLog.map((a) => (
              <div key={a.id} style={styles.entryCard}>
                <div style={styles.entryDate}>{fmtDateTime(a.date)} · {a.provider}</div>
                <div style={{ fontSize: 13.5, color: "#12312D", marginTop: 4 }}>{a.summary}</div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

// A small always-visible "Saving…" indicator. The clinic record is saved as one block, so a
// save can take a few seconds on a slow connection; this makes it obvious the app is working
// rather than frozen, and after a few seconds it says so plainly.
function SavingPill() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div style={styles.savingPill} role="status" aria-live="polite">
      <style>{`@keyframes aamc-spin { to { transform: rotate(360deg); } }`}</style>
      <span style={styles.savingSpinner} />
      <span>{slow ? "Still saving — slow connection. Please keep this page open." : "Saving…"}</span>
    </div>
  );
}

// Wraps a form's save so it (a) can't be double-clicked into creating two records, (b) shows
// "Saving…" on the button, and (c) only closes/clears the form when the save really
// succeeded — if it fails, whatever was typed is still there to try again.
function useSaveGuard() {
  const [saving, setSaving] = useState(false);
  const lock = useRef(false);
  const run = useCallback(async (fn, onSuccess) => {
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    try {
      const ok = await fn();
      if (ok !== false && onSuccess) onSuccess();
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }, []);
  return [saving, run];
}

function ChartTab({ history, onAddNote, onEditNote }) {
  const [saving, run] = useSaveGuard();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [note, setNote] = useState("");
  const [weight, setWeight] = useState("");
  const [bp, setBp] = useState("");
  const [heartRate, setHeartRate] = useState("");
  const [temp, setTemp] = useState("");

  function resetForm() {
    setNote(""); setWeight(""); setBp(""); setHeartRate(""); setTemp("");
    setEditingId(null); setShowForm(false);
  }

  function startAdd() {
    resetForm();
    setShowForm(true);
  }

  function startEdit(h) {
    setNote(h.note || "");
    setWeight(h.weight || "");
    setBp(h.bp || "");
    setHeartRate(h.heartRate || "");
    setTemp(h.temp || "");
    setEditingId(h.id);
    setShowForm(true);
  }

  function save() {
    if (!note.trim() || saving) return;
    const payload = { note: note.trim(), weight: weight.trim(), bp: bp.trim(), heartRate: heartRate.trim(), temp: temp.trim() };
    run(() => (editingId ? onEditNote(editingId, payload) : onAddNote(payload)), resetForm);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}>
        <button style={styles.primaryBtn} onClick={() => (showForm ? resetForm() : startAdd())}>
          <Plus size={15} /> Add chart note
        </button>
      </div>
      {showForm && (
        <div style={styles.card}>
          <div style={{ fontSize: 11.5, color: "#5B6B68", marginBottom: 4 }}>Vitals (optional)</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            <Field label="Weight" style={{ flex: 1, minWidth: 110 }}>
              <input style={styles.input} value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 62 kg" />
            </Field>
            <Field label="Blood Pressure" style={{ flex: 1, minWidth: 110 }}>
              <input style={styles.input} value={bp} onChange={(e) => setBp(e.target.value)} placeholder="e.g. 120/80" />
            </Field>
            <Field label="Heart Rate" style={{ flex: 1, minWidth: 110 }}>
              <input style={styles.input} value={heartRate} onChange={(e) => setHeartRate(e.target.value)} placeholder="e.g. 78 bpm" />
            </Field>
            <Field label="Temperature" style={{ flex: 1, minWidth: 110 }}>
              <input style={styles.input} value={temp} onChange={(e) => setTemp(e.target.value)} placeholder="e.g. 36.8°C" />
            </Field>
          </div>
          <Field label="Note">
            <textarea style={{ ...styles.input, minHeight: 80, fontFamily: "inherit" }} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button style={{ ...styles.primaryBtn, justifyContent: "center", ...(saving ? styles.btnBusy : {}) }} onClick={save} disabled={saving}>
              {saving ? "Saving…" : <><Check size={15} /> {editingId ? "Save changes" : "Save note"}</>}
            </button>
            {editingId && (
              <button style={{ ...styles.linkBtn, padding: "9px 14px" }} onClick={resetForm}>Cancel</button>
            )}
          </div>
        </div>
      )}
      <SectionCard title="Chart history">
        {history.length === 0 ? (
          <EmptyState text="No chart notes yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {history.map((h) => {
              const vitalsLine = [
                h.weight ? `Wt ${h.weight}` : "",
                h.bp ? `BP ${h.bp}` : "",
                h.heartRate ? `HR ${h.heartRate}` : "",
                h.temp ? `Temp ${h.temp}` : "",
              ].filter(Boolean).join(" · ") || h.vitals; // h.vitals covers notes saved before this field split
              return (
                <div key={h.id} style={styles.entryCard}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={styles.entryDate}>{fmtDateTime(h.date)}{h.provider ? ` · ${h.provider}` : ""}</div>
                    <button style={styles.linkBtn} onClick={() => startEdit(h)}><Pencil size={12} /> Edit</button>
                  </div>
                  {vitalsLine && <div style={{ ...styles.mono, fontSize: 12, color: "#0F5E56", marginBottom: 4 }}>{vitalsLine}</div>}
                  <div style={{ fontSize: 13.5, color: "#2A3B38" }}>{h.note}</div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function PlansTab({ plans, onAddPlan, onEditPlan, onOrderLabs, history, rx, labRequests, icdCodes }) {
  const [saving, run] = useSaveGuard();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [subjective, setSubjective] = useState("");
  const [objective, setObjective] = useState("");
  const [assessment, setAssessment] = useState("");
  const [plan, setPlan] = useState("");
  const [followUp, setFollowUp] = useState("");

  function resetForm() {
    setSubjective(""); setObjective(""); setAssessment(""); setPlan(""); setFollowUp("");
    setEditingId(null); setShowForm(false);
  }

  function startAdd() {
    const today = new Date().toISOString();
    setSubjective(formatChartNotesForSubjective(history, today));
    setObjective(formatVitalsForObjective(getLatestVitals(history.filter((h) => isSameDay(h.date, today)))));
    setAssessment("");
    setPlan(formatPlanFromRxAndLabs(rx, labRequests, today));
    setFollowUp("");
    setEditingId(null);
    setShowForm(true);
  }

  function startEdit(p) {
    setSubjective(p.subjective || "");
    setObjective(p.objective || "");
    setAssessment(p.assessment || p.diagnosis || ""); // p.diagnosis covers plans saved before S/O were added
    setPlan(p.plan || "");
    setFollowUp(p.followUp || "");
    setEditingId(p.id);
    setShowForm(true);
  }

  function save() {
    // No field is required — a plan can be saved blank and filled in (or synced into) later.
    const payload = {
      subjective: subjective.trim(),
      objective: objective.trim(),
      assessment: assessment.trim(),
      plan: plan.trim(),
      followUp: followUp.trim(),
    };
    if (saving) return;
    run(() => (editingId ? onEditPlan(editingId, payload) : onAddPlan(payload)), resetForm);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 10 }}>
        <button style={{ ...styles.primaryBtn, background: "#fff", color: "#0F5E56", border: "1px solid #0F5E56" }} onClick={onOrderLabs}>
          <ClipboardList size={15} /> Order labs &amp; diagnostics
        </button>
        <button style={styles.primaryBtn} onClick={() => (showForm ? resetForm() : startAdd())}>
          <Plus size={15} /> New treatment plan
        </button>
      </div>
      {showForm && (
        <div style={styles.card}>
          <Field label="S · Subjective">
            <textarea style={{ ...styles.input, minHeight: 80, fontFamily: "inherit" }} value={subjective} onChange={(e) => setSubjective(e.target.value)} placeholder="What the patient reports — symptoms, complaints, history" />
          </Field>
          {subjective && (
            <div style={{ fontSize: 11, color: "#8A9793", marginTop: -6, marginBottom: 10 }}>
              Filled in from this patient's chart notes from today — edit or trim freely.
            </div>
          )}
          <Field label="O · Objective">
            <textarea style={{ ...styles.input, minHeight: 70, fontFamily: "inherit" }} value={objective} onChange={(e) => setObjective(e.target.value)} placeholder="Measurable findings — vitals, exam findings, results" />
          </Field>
          {objective && objective === formatVitalsForObjective(getLatestVitals(history.filter((h) => isSameDay(h.date, new Date().toISOString())))) && (
            <div style={{ fontSize: 11, color: "#8A9793", marginTop: -6, marginBottom: 10 }}>
              Filled in from this patient's vitals recorded today — edit or trim freely.
            </div>
          )}
          <Field label="A · Assessment">
            <AssessmentAutocomplete
              value={assessment}
              onChange={setAssessment}
              icdCodes={icdCodes}
              placeholder="Diagnosis or clinical impression — start typing for ICD-10 suggestions"
              minHeight={60}
            />
          </Field>
          <Field label="P · Plan">
            <textarea style={{ ...styles.input, minHeight: 90, fontFamily: "inherit" }} value={plan} onChange={(e) => setPlan(e.target.value)} placeholder="Interventions, goals, patient education, referrals…" />
          </Field>
          {plan && plan === formatPlanFromRxAndLabs(rx, labRequests, new Date().toISOString()) && (
            <div style={{ fontSize: 11, color: "#8A9793", marginTop: -6, marginBottom: 10 }}>
              Filled in from today's prescription(s) and lab/diagnostic request(s) — add anything else and edit freely.
            </div>
          )}
          <Field label="Follow-up">
            <input style={styles.input} value={followUp} onChange={(e) => setFollowUp(e.target.value)} placeholder="e.g. Recheck in 2 weeks" />
          </Field>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <button style={{ ...styles.primaryBtn, justifyContent: "center", ...(saving ? styles.btnBusy : {}) }} onClick={save} disabled={saving}>
              {saving ? "Saving…" : <><Check size={15} /> {editingId ? "Save changes" : "Save plan"}</>}
            </button>
            {editingId && (
              <button style={{ ...styles.linkBtn, padding: "9px 14px" }} onClick={resetForm}>Cancel</button>
            )}
          </div>
        </div>
      )}
      <SectionCard title="Treatment plan history">
        {plans.length === 0 ? (
          <EmptyState text="No treatment plans yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {plans.map((p) => (
              <div key={p.id} style={styles.entryCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={styles.entryDate}>{fmtDateTime(p.date)} · {p.provider}</div>
                  <button style={styles.linkBtn} onClick={() => startEdit(p)}><Pencil size={12} /> Edit</button>
                </div>
                {p.subjective && <SoapLine label="S" text={p.subjective} />}
                {p.objective && <SoapLine label="O" text={p.objective} />}
                {(p.assessment || p.diagnosis) && <SoapLine label="A" text={p.assessment || p.diagnosis} bold />}
                <SoapLine label="P" text={p.plan} />
                {p.followUp && <div style={{ fontSize: 12, color: "#5B6B68", marginTop: 4 }}>Follow-up: {p.followUp}</div>}
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function SoapLine({ label, text, bold }) {
  return (
    <div style={{ display: "flex", gap: 8, marginTop: 4, alignItems: "flex-start" }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: "#0F5E56", width: 14, flexShrink: 0, marginTop: 1 }}>{label}</span>
      <span style={{ fontSize: 13.5, color: bold ? "#12312D" : "#2A3B38", fontWeight: bold ? 600 : 400, whiteSpace: "pre-wrap" }}>{text}</span>
    </div>
  );
}

function RxTab({ rx, onAddRx, onEditRx, isPeds, patient, clinicInfo, provider, commonMeds, rxTemplates, history, dosingRules, userRole, onSignDocument, hasPinSet }) {
  const [saving, run] = useSaveGuard();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [meds, setMeds] = useState([{ name: "", qty: "", am: "", nn: "", pm: "", remarks: "", indication: "" }]);
  const [notes, setNotes] = useState("");
  const [openSuggestRow, setOpenSuggestRow] = useState(null);
  const [printRx, setPrintRx] = useState(null);
  const [signingId, setSigningId] = useState(null);

  const medList = commonMeds;
  const templateList = rxTemplates;
  const patientWeightKg = parseFloat(getLatestVitals(history).weight) || null;

  function resetForm() {
    setMeds([{ name: "", qty: "", am: "", nn: "", pm: "", remarks: "", indication: "" }]);
    setNotes("");
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(r) {
    setMeds(r.meds.map((m) => ({ ...m })));
    setNotes(r.notes || "");
    setEditingId(r.id);
    setShowForm(true);
  }

  function applyTemplate(tpl) {
    setMeds(tpl.meds.map((m) => ({ ...m })));
  }

  function applyWeightDose(i, perDoseMl) {
    const mlStr = `${perDoseMl}mL`;
    setMeds((m) => m.map((row, idx) => (idx === i ? { ...row, am: mlStr, nn: mlStr, pm: mlStr } : row)));
  }

  function updateMed(i, field, val) {
    setMeds((m) => m.map((row, idx) => (idx === i ? { ...row, [field]: val } : row)));
  }
  function addMedRow() {
    setMeds((m) => [...m, { name: "", qty: "", am: "", nn: "", pm: "", remarks: "", indication: "" }]);
  }
  function removeMedRow(i) {
    setMeds((m) => m.filter((_, idx) => idx !== i));
  }
  function pickSuggestion(i, med) {
    const slots = deriveDoseSlots(med.frequency, med.dosage);
    const remarks = buildRemarks(med.duration, med.notes);
    // If a weight-based dosing rule applies to this medication and the patient's weight is
    // known, use the calculated mL instead of the medication's generic default dose — still a
    // normal editable text field afterward, this just sets the starting value automatically.
    const doseRule = getWeightDosingRule(med.name, dosingRules);
    const doseCalc = doseRule ? computeWeightDose(med.name, patientWeightKg, doseRule) : null;
    const finalSlots = doseCalc
      ? { am: `${doseCalc.perDoseMl}mL`, nn: `${doseCalc.perDoseMl}mL`, pm: `${doseCalc.perDoseMl}mL` }
      : slots;
    setMeds((m) => m.map((row, idx) => (idx === i ? { ...row, name: med.name, am: finalSlots.am, nn: finalSlots.nn, pm: finalSlots.pm, remarks, indication: med.indication || row.indication } : row)));
    setOpenSuggestRow(null);
  }

  function handlePrint(r) {
    setPrintRx(r);
    setTimeout(() => {
      window.print();
    }, 60);
  }

  useEffect(() => {
    function afterPrint() { setPrintRx(null); }
    window.addEventListener("afterprint", afterPrint);
    return () => window.removeEventListener("afterprint", afterPrint);
  }, []);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}>
        {canEditClinical(userRole) ? (
          <button style={styles.primaryBtn} onClick={() => (showForm ? resetForm() : setShowForm(true))}>
            <Plus size={15} /> New prescription
          </button>
        ) : (
          <div style={{ fontSize: 12, color: "#8A9793" }}>Only nurses and physicians can create or edit prescriptions.</div>
        )}
      </div>
      {showForm && canEditClinical(userRole) && (
        <div style={styles.card}>
          {templateList.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: "#12312D", marginBottom: 6 }}>
                Use a diagnosis template
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {templateList.map((tpl) => (
                  <button key={tpl.id} type="button" style={styles.pillToggle} onClick={() => applyTemplate(tpl)}>
                    {tpl.label} ({tpl.meds.length})
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 11, color: "#8A9793", marginTop: 6 }}>
                Fills in every medication from the template at once — delete any rows that don't apply
                (e.g. pick one antibiotic out of several options) before saving.
              </div>
            </div>
          )}
          <div style={{ fontSize: 11.5, color: "#5B6B68", marginBottom: 10 }}>
            Showing your clinic's medications as you type — start typing a medication
            name (3+ letters) and pick a match to auto-fill quantity slots and remarks. You can still edit
            anything after picking, or skip suggestions and type your own.
          </div>
          <div style={{ display: "flex", gap: 8, fontSize: 11, color: "#8A9793", padding: "0 0 4px", fontWeight: 600 }}>
            <div style={{ flex: 2 }}></div>
            <div style={{ width: 56, textAlign: "center" }}>No.</div>
            <div style={{ width: 50, textAlign: "center" }}>AM</div>
            <div style={{ width: 50, textAlign: "center" }}>NN</div>
            <div style={{ width: 50, textAlign: "center" }}>PM</div>
            <div style={{ flex: 1.4 }}></div>
          </div>
          {meds.map((row, i) => {
            const q = row.name.trim().toLowerCase();
            const suggestions =
              q.length >= 3
                ? medList.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 6)
                : [];
            const doseRule = getWeightDosingRule(row.name, dosingRules);
            const doseCalc = doseRule ? computeWeightDose(row.name, patientWeightKg, doseRule) : null;
            return (
              <div key={i} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                  <Field label="Medication" style={{ flex: 2, position: "relative" }}>
                    <input
                      style={styles.input}
                      value={row.name}
                      onChange={(e) => {
                        updateMed(i, "name", e.target.value);
                        setOpenSuggestRow(i);
                      }}
                      onFocus={() => setOpenSuggestRow(i)}
                      onBlur={() => setTimeout(() => setOpenSuggestRow((r) => (r === i ? null : r)), 120)}
                      placeholder="Start typing e.g. Cef, Para, Salbu…"
                      autoComplete="off"
                    />
                    {openSuggestRow === i && suggestions.length > 0 && (
                      <div style={styles.suggestBox}>
                        {suggestions.map((m) => (
                          <div
                            key={m.name}
                            style={styles.suggestItem}
                            onMouseDown={() => pickSuggestion(i, m)}
                          >
                            <div style={{ fontWeight: 600, fontSize: 13 }}>
                              {m.name}{m.indication ? <span style={{ fontWeight: 400, color: "#0F5E56" }}> · {m.indication}</span> : ""}
                            </div>
                            <div style={{ fontSize: 11.5, color: "#5B6B68" }}>
                              {m.dosage} · {m.frequency} · {m.duration}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Field>
                  <input style={{ ...styles.input, width: 56, textAlign: "center" }} value={row.qty} onChange={(e) => updateMed(i, "qty", e.target.value)} placeholder="No." />
                  <input style={{ ...styles.input, width: 50, textAlign: "center" }} value={row.am} onChange={(e) => updateMed(i, "am", e.target.value)} placeholder="0" />
                  <input style={{ ...styles.input, width: 50, textAlign: "center" }} value={row.nn} onChange={(e) => updateMed(i, "nn", e.target.value)} placeholder="0" />
                  <input style={{ ...styles.input, width: 50, textAlign: "center" }} value={row.pm} onChange={(e) => updateMed(i, "pm", e.target.value)} placeholder="0" />
                  <input style={{ ...styles.input, flex: 1.4 }} value={row.remarks} onChange={(e) => updateMed(i, "remarks", e.target.value)} placeholder="e.g. for 7 days after meals" />
                  {meds.length > 1 && (
                    <button style={styles.iconBtn} onClick={() => removeMedRow(i)} aria-label="Remove"><Trash2 size={14} /></button>
                  )}
                </div>
                <input
                  style={{ ...styles.input, marginTop: 6, fontSize: 12.5 }}
                  value={row.indication}
                  onChange={(e) => updateMed(i, "indication", e.target.value)}
                  placeholder="Indication (optional) — e.g. Antibiotics, for cough, for fever"
                />
                {doseRule && (
                  <div style={styles.doseHint}>
                    {doseCalc ? (
                      <>
                        <b>Weight-based dose — already applied to AM/NN/PM:</b> {dosingRuleLabel(doseRule)} × {patientWeightKg}kg
                        {" "}= {doseCalc.totalDailyMg}mg/day ({doseCalc.concentrationLabel} formulation)
                        {" "}→ <b>{doseCalc.perDoseMl}mL per dose</b>
                        <button type="button" style={styles.doseHintBtn} onClick={() => applyWeightDose(i, doseCalc.perDoseMl)}>
                          Reapply to AM/NN/PM
                        </button>
                      </>
                    ) : !doseRule.mgPerKgPerDay || !doseRule.everyHours ? (
                      <>
                        <b>Weight-based dosing not set up yet</b> for {doseRule.drugMatch} — add the mg/kg/day
                        and dosing interval in Medications → Dosing Rules.
                      </>
                    ) : (
                      <>
                        <b>Weight-based dosing available</b> ({dosingRuleLabel(doseRule)}) — add this patient's weight
                        in a chart note first to get an mL suggestion.
                      </>
                    )}
                    <div style={{ fontSize: 10.5, color: "#8A9793", marginTop: 3 }}>
                      Calculated and filled in automatically — still fully editable above, and not a substitute for clinical judgment.
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <button style={styles.linkBtn} onClick={addMedRow}><Plus size={13} /> Add another medication</button>
          <Field label="Notes for patient/pharmacy">
            <textarea style={{ ...styles.input, minHeight: 60, fontFamily: "inherit" }} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <button
              style={{ ...styles.primaryBtn, justifyContent: "center", ...(saving ? styles.btnBusy : {}) }}
              disabled={saving}
              onClick={() => {
                const validMeds = meds.filter((m) => m.name.trim());
                if (validMeds.length === 0) return;
                if (saving) return;
                run(() => (editingId ? onEditRx(editingId, { meds: validMeds, notes: notes.trim() }) : onAddRx({ meds: validMeds, notes: notes.trim() })), resetForm);
              }}
            >
              {saving ? "Saving…" : <><Check size={15} /> {editingId ? "Save changes" : "Save prescription"}</>}
            </button>
            {editingId && (
              <button style={{ ...styles.linkBtn, padding: "9px 14px" }} onClick={resetForm}>Cancel</button>
            )}
          </div>
        </div>
      )}
      <SectionCard title="Prescription history">
        {rx.length === 0 ? (
          <EmptyState text="No prescriptions yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {rx.map((r) => (
              <div key={r.id} style={styles.entryCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={styles.entryDate}>{fmtDateTime(r.date)} · {r.provider}</div>
                  <div style={{ display: "flex", gap: 10 }}>
                    {canEditClinical(userRole) && (
                      <button style={styles.linkBtn} onClick={() => startEdit(r)}>
                        <Pencil size={12} /> Edit
                      </button>
                    )}
                    {canSignDocuments(userRole) && !r.signedBy && (
                      <button style={styles.linkBtn} onClick={() => setSigningId(r.id)}>
                        <Check size={13} /> Sign
                      </button>
                    )}
                    <button style={styles.linkBtn} onClick={() => handlePrint(r)}>
                      <FileText size={13} /> Print
                    </button>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 4 }}>
                  {r.meds.map((m, idx) => (
                    <div key={idx} style={{ ...styles.mono, fontSize: 12.5, color: "#12312D" }}>
                      {m.qty ? `[${m.qty}] ` : ""}{m.name}{m.indication ? ` (${m.indication})` : ""} — AM {m.am || "0"} · NN {m.nn || "0"} · PM {m.pm || "0"}{m.remarks ? ` — ${m.remarks}` : ""}
                    </div>
                  ))}
                </div>
                {r.notes && <div style={{ fontSize: 12.5, color: "#5B6B68", marginTop: 6 }}>{r.notes}</div>}
                {r.signedBy && <div style={{ marginTop: 6 }}><SignedBadge signedBy={r.signedBy} signedAt={r.signedAt} /></div>}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {signingId && (
        <SignDocumentModal
          docLabel="prescription"
          hasPinSet={hasPinSet}
          onClose={() => setSigningId(null)}
          onConfirm={(pin) => onSignDocument("prescriptions", signingId, pin)}
        />
      )}

      <div id="rx-print-area">
        {printRx && <PrintableRx rx={printRx} patient={patient} clinicInfo={clinicInfo} provider={printRx.provider || provider} vitals={getLatestVitals(history)} />}
      </div>
    </div>
  );
}

/* ---------------- Printable Rx (matches clinic paper pad) ---------------- */
function PrintableRx({ rx, patient, clinicInfo, provider, vitals }) {
  const age = calcAge(patient.dob);
  const today = new Date(rx.date || Date.now());
  const v = vitals || {};
  const tier = getRxDensityTier(rx.meds.length);
  const th = { border: "1px solid #333", padding: tier.cellPad, background: "#F1F4F3", textAlign: "left", fontSize: tier.thFont };
  const td = { border: "1px solid #333", padding: tier.cellPad, verticalAlign: "top", fontSize: tier.tableFont };
  const tdCenter = { ...td, textAlign: "center" };

  return (
    <div style={printStylesRxA6.page}>
      <div style={printStylesRxA6.headerRow}>
        <div style={printStylesRxA6.logoCircle}>
          <Stethoscope size={17} color="#0F5E56" />
        </div>
        <div style={printStylesRxA6.headerTextCol}>
          <div style={printStylesRxA6.clinicName}>{clinicInfo.name}</div>
          <div style={printStylesRxA6.clinicSub}>{clinicInfo.address}</div>
          <div style={printStylesRxA6.clinicSub}>{clinicInfo.phone}</div>
        </div>
        <div style={printStylesRxA6.headerSpacer} />
      </div>

      <div style={printStylesRxA6.fieldsCol}>
        <div style={printStylesRxA6.fieldLine}>
          <b>Name:</b> {patient.name} &nbsp;&nbsp; <b>Age/Sex:</b> {age !== null ? age : "—"} / {(patient.sex || "").slice(0, 1)} &nbsp;&nbsp; <b>Date:</b> {fmtDate(today)}
        </div>
        <div style={printStylesRxA6.fieldLine}><b>Address:</b> {patient.address || ""}</div>
        <div style={printStylesRxA6.fieldLine}>
          <b>Wt:</b> {v.weight || "___"}
        </div>
      </div>

      <div style={{ fontSize: tier.rxMark, fontWeight: 800, color: "#555", margin: "5px 0 6px" }}>
        R<span style={{ fontSize: "0.6em" }}>x</span>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ ...th, width: 17 }}>No</th>
            <th style={th}>Medications and Dosage</th>
            <th style={{ ...th, width: 24 }}>AM</th>
            <th style={{ ...th, width: 24 }}>NN</th>
            <th style={{ ...th, width: 24 }}>PM</th>
            <th style={{ ...th, width: 106 }}>Remarks</th>
          </tr>
        </thead>
        <tbody>
          {rx.meds.map((m, i) => (
            <tr key={i}>
              <td style={tdCenter}>{m.qty || ""}</td>
              <td style={td}>
                <div style={{ fontSize: tier.medNameFont }}>{m.name}</div>
                {m.indication && <div style={{ fontSize: tier.indicationFont, marginTop: 1 }}>({m.indication})</div>}
              </td>
              <td style={tdCenter}>{m.am || ""}</td>
              <td style={tdCenter}>{m.nn || ""}</td>
              <td style={tdCenter}>{m.pm || ""}</td>
              <td style={td}>{m.remarks || ""}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {rx.notes && (
        <div style={{ fontSize: Math.max(tier.tableFont, 9), marginTop: 7 }}>
          <b>Notes:</b> {rx.notes}
        </div>
      )}

      <div style={printStylesRxA6.footerRow}>
        <div style={printStylesRxA6.followUp}>Follow-up: ________, {today.getFullYear()}</div>
        <div style={printStylesRxA6.signatureRow}>
          <div style={printStylesRxA6.signatureBlock}>
            <div style={printStylesRxA6.signatureSpace} />
            <div style={printStylesRxA6.signatureLine}>{provider}</div>
            <div style={{ fontSize: 9 }}>Medical Doctor</div>
            <div style={{ fontSize: 9 }}>License No. {licenseFor(provider) || "__________"}</div>
          </div>
        </div>
      </div>
      {rx.signedBy && (
        <div style={{ fontSize: 8, color: "#0F5E56", marginTop: 5, textAlign: "right" }}>
          Electronically signed by {rx.signedBy} — {fmtDateTime(rx.signedAt)}
        </div>
      )}
    </div>
  );
}

/* ---------------- Forms (Medical Certificate, etc.) ---------------- */
function FormsTab({ certs, exams, labRequests, onAddCertificate, onAddExam, onAddLabRequest, onEditLabRequest, patient, clinicInfo, provider, jumpTo, onJumped, labTemplates, persistLabTemplates, showToast, plans, userRole, icdCodes, onSignDocument, hasPinSet }) {
  const [formType, setFormType] = useState("cert");
  const [autoOpenLabs, setAutoOpenLabs] = useState(false);

  useEffect(() => {
    if (jumpTo === "labs") {
      setFormType("labs");
      setAutoOpenLabs(true);
      onJumped && onJumped();
    }
  }, [jumpTo]);

  return (
    <div>
      <div style={styles.subNavRow}>
        <button
          style={{ ...styles.subNavBtn, ...(formType === "cert" ? styles.subNavBtnActive : {}) }}
          onClick={() => setFormType("cert")}
        >
          Medical Certificate
        </button>
        <button
          style={{ ...styles.subNavBtn, ...(formType === "exam" ? styles.subNavBtnActive : {}) }}
          onClick={() => setFormType("exam")}
        >
          Physical Exam Report
        </button>
        <button
          style={{ ...styles.subNavBtn, ...(formType === "labs" ? styles.subNavBtnActive : {}) }}
          onClick={() => setFormType("labs")}
        >
          Lab &amp; Diagnostic Request
        </button>
      </div>
      {formType === "cert" && (
        <MedCertSection certs={certs} onAddCertificate={onAddCertificate} patient={patient} clinicInfo={clinicInfo} provider={provider} plans={plans} icdCodes={icdCodes} userRole={userRole} onSignDocument={onSignDocument} hasPinSet={hasPinSet} />
      )}
      {formType === "exam" && (
        <PhysicalExamSection exams={exams} onAddExam={onAddExam} patient={patient} clinicInfo={clinicInfo} provider={provider} />
      )}
      {formType === "labs" && (
        <LabRequestSection
          labRequests={labRequests}
          onAddLabRequest={onAddLabRequest}
          onEditLabRequest={onEditLabRequest}
          patient={patient}
          clinicInfo={clinicInfo}
          provider={provider}
          autoOpen={autoOpenLabs}
          onAutoOpened={() => setAutoOpenLabs(false)}
          labTemplates={labTemplates}
          persistLabTemplates={persistLabTemplates}
          showToast={showToast}
          userRole={userRole}
          onSignDocument={onSignDocument}
          hasPinSet={hasPinSet}
        />
      )}
    </div>
  );
}

function MedCertSection({ certs, onAddCertificate, patient, clinicInfo, provider, plans, icdCodes, userRole, onSignDocument, hasPinSet }) {
  const [saving, run] = useSaveGuard();
  const [showForm, setShowForm] = useState(false);
  const [examDate, setExamDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState("");
  const [assessment, setAssessment] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [maintMeds, setMaintMeds] = useState("");
  const [backDate, setBackDate] = useState("");
  const [printCert, setPrintCert] = useState(null);
  const [signingId, setSigningId] = useState(null);

  const latestDiagnosis = (plans && plans[0] && (plans[0].assessment || plans[0].diagnosis)) || "";

  function startAdd() {
    setExamDate(new Date().toISOString().slice(0, 10));
    setReason("");
    setAssessment(latestDiagnosis);
    setRecommendation("");
    setMaintMeds("");
    setBackDate("");
    setShowForm(true);
  }

  // Recommendation templates: each chip appends one numbered line (skips exact repeats)
  function addRecLine(text) {
    setRecommendation((prev) => {
      const lines = prev.split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines.some((l) => l.replace(/^\d+\.\s*/, "").toLowerCase() === text.toLowerCase())) return prev;
      return [...lines, `${lines.length + 1}. ${text}`].join("\n");
    });
  }
  function addTupadTemplate() {
    const meds = maintMeds.trim().replace(/[.\s]+$/, "");
    if (meds) addRecLine(`Continue ${meds.replace(/,\s*(?=[^,]*$)/, " and ")}.`);
    addRecLine("For Chem 12");
    addRecLine("Fit to join TUPAD activities");
  }
  const recChip = { border: "1px solid #C9D3D0", background: "#fff", borderRadius: 8, padding: "5px 10px", fontSize: 12.5, cursor: "pointer", color: "#12312D" };

  function handlePrint(c) {
    setPrintCert(c);
    setTimeout(() => window.print(), 60);
  }

  useEffect(() => {
    function afterPrint() { setPrintCert(null); }
    window.addEventListener("afterprint", afterPrint);
    return () => window.removeEventListener("afterprint", afterPrint);
  }, []);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}>
        <button style={styles.primaryBtn} onClick={() => (showForm ? setShowForm(false) : startAdd())}>
          <Plus size={15} /> New medical certificate
        </button>
      </div>

      {showForm && (
        <div style={styles.card}>
          <div style={{ fontSize: 11.5, color: "#5B6B68", marginBottom: 10 }}>
            Name, age, sex, and address are pulled from {patient.name}'s patient record automatically —
            just fill in the exam details below.
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Field label="Examined on" style={{ flex: 1 }}>
              <input type="date" style={styles.input} value={examDate} onChange={(e) => setExamDate(e.target.value)} />
            </Field>
            <Field label="For (reason / diagnosis)" style={{ flex: 2 }}>
              <input style={styles.input} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. upper respiratory tract infection" />
            </Field>
          </div>
          <Field label="Assessment / Impression">
            <AssessmentAutocomplete
              value={assessment}
              onChange={setAssessment}
              icdCodes={icdCodes}
              placeholder="Start typing for ICD-10 suggestions"
              minHeight={80}
            />
          </Field>
          {latestDiagnosis && assessment === latestDiagnosis && (
            <div style={{ fontSize: 11, color: "#8A9793", marginTop: -6, marginBottom: 10 }}>
              Filled in from the most recent treatment plan — edit freely, it won't change the treatment plan itself.
            </div>
          )}
          <Field label="Recommendation/s">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 11.5, color: "#5B6B68" }}>Templates:</span>
              <button type="button" style={recChip} onClick={() => addRecLine("Fit to work.")}>Fit to work</button>
              <button type="button" style={recChip} onClick={() => backDate && addRecLine(`May go back to work on ${fmtDate(backDate)}.`)} title="Pick a date first">May go back to work on</button>
              <input type="date" style={{ ...styles.input, width: 150, padding: "4px 8px" }} value={backDate} onChange={(e) => setBackDate(e.target.value)} />
              <button type="button" style={{ ...recChip, borderColor: "#0F5E56", color: "#0F5E56", fontWeight: 600 }} onClick={addTupadTemplate}>TUPAD</button>
            </div>
            <input
              style={{ ...styles.input, marginBottom: 6 }}
              value={maintMeds}
              onChange={(e) => setMaintMeds(e.target.value)}
              placeholder="Maintenance meds for TUPAD line (optional) — e.g. Losartan 50mg once a day, Amlodipine 5mg once a day"
            />
            <textarea style={{ ...styles.input, minHeight: 80, fontFamily: "inherit" }} value={recommendation} onChange={(e) => setRecommendation(e.target.value)} />
          </Field>
          <button
            style={{ ...styles.primaryBtn, justifyContent: "center", marginTop: 6, ...(saving ? styles.btnBusy : {}) }}
            disabled={saving}
            onClick={() => {
              if (saving || (!reason.trim() && !assessment.trim())) return;
              run(
                () => onAddCertificate({ examDate, reason: reason.trim(), assessment: assessment.trim(), recommendation: recommendation.trim() }),
                () => { setReason(""); setAssessment(""); setRecommendation(""); setMaintMeds(""); setBackDate(""); setShowForm(false); }
              );
            }}
          >
            {saving ? "Saving…" : <><Check size={15} /> Save certificate</>}
          </button>
        </div>
      )}

      <SectionCard title="Medical certificates issued">
        {certs.length === 0 ? (
          <EmptyState text="No medical certificates issued yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {certs.map((c) => (
              <div key={c.id} style={styles.entryCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={styles.entryDate}>{fmtDateTime(c.date)} · {c.provider}</div>
                  <div style={{ display: "flex", gap: 10 }}>
                    {canSignDocuments(userRole) && !c.signedBy && (
                      <button style={styles.linkBtn} onClick={() => setSigningId(c.id)}>
                        <Check size={13} /> Sign
                      </button>
                    )}
                    <button style={styles.linkBtn} onClick={() => handlePrint(c)}>
                      <FileText size={13} /> Print
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 13.5, color: "#12312D", marginTop: 4 }}>
                  Examined {fmtDate(c.examDate)}{c.reason ? ` for ${c.reason}` : ""}
                </div>
                {c.assessment && <div style={{ fontSize: 12.5, color: "#5B6B68", marginTop: 4 }}>{c.assessment}</div>}
                {c.signedBy && <div style={{ marginTop: 6 }}><SignedBadge signedBy={c.signedBy} signedAt={c.signedAt} /></div>}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {signingId && (
        <SignDocumentModal
          docLabel="medical certificate"
          hasPinSet={hasPinSet}
          onClose={() => setSigningId(null)}
          onConfirm={(pin) => onSignDocument("certificates", signingId, pin)}
        />
      )}

      <div id="cert-print-area">
        {printCert && <PrintableMedCert cert={printCert} patient={patient} clinicInfo={clinicInfo} provider={printCert.provider || provider} />}
      </div>
    </div>
  );
}

function Blank({ children, minWidth = 90 }) {
  return (
    <span style={{ ...printStyles.blank, minWidth }}>
      {children}
    </span>
  );
}

function YesNo({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {["NO", "YES"].map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          style={{ ...styles.pillToggle, ...(value === v ? styles.pillToggleActive : {}) }}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

function CheckGroup({ items, checked, onToggle, columns = 2 }) {
  return (
    <div style={{ columns, WebkitColumns: columns, columnGap: 22 }}>
      {items.map((label) => (
        <label key={label} style={styles.checkItem}>
          <input type="checkbox" checked={!!checked[label]} onChange={() => onToggle(label)} style={{ marginTop: 2, flexShrink: 0 }} />
          <span>{label}</span>
        </label>
      ))}
    </div>
  );
}

/* ---------------- Physical Exam Report section ---------------- */
function PhysicalExamSection({ exams, onAddExam, patient, clinicInfo, provider }) {
  const [saving, run] = useSaveGuard();
  const [showForm, setShowForm] = useState(false);
  const [printExam, setPrintExam] = useState(null);

  const [classification, setClassification] = useState("Pre-Employment");
  const [classificationOther, setClassificationOther] = useState("");

  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [occupation, setOccupation] = useState("");
  const [company, setCompany] = useState("");
  const [mobile, setMobile] = useState(patient.contact || "");
  const [gender, setGender] = useState(patient.sex === "Male" ? "Male" : patient.sex === "Female" ? "Female" : "");
  const [birthDate, setBirthDate] = useState(patient.dob || "");
  const [civilStatus, setCivilStatus] = useState("");
  const [address, setAddress] = useState(patient.address || "");

  const [symptomChecks, setSymptomChecks] = useState({});
  const [pastChecks, setPastChecks] = useState({});
  const [pastOthers, setPastOthers] = useState("");
  const [hospitalized, setHospitalized] = useState("NO");
  const [hospYear, setHospYear] = useState("");
  const [hospReason, setHospReason] = useState("");

  const [familyChecks, setFamilyChecks] = useState({});
  const [familyCancer, setFamilyCancer] = useState(false);
  const [familyCancerType, setFamilyCancerType] = useState("");
  const [familyOthers, setFamilyOthers] = useState("");

  const [smoke, setSmoke] = useState("NO");
  const [smokeAmount, setSmokeAmount] = useState("");
  const [smokeStoppedSince, setSmokeStoppedSince] = useState("");
  const [alcohol, setAlcohol] = useState("NO");
  const [alcoholFrequency, setAlcoholFrequency] = useState("Daily");
  const [alcoholYears, setAlcoholYears] = useState("");
  const [alcoholKind, setAlcoholKind] = useState("");

  const [lmp, setLmp] = useState("");
  const [pregnant, setPregnant] = useState("NO");
  const [pregnancyProblems, setPregnancyProblems] = useState("");

  const [presentMed, setPresentMed] = useState("NO");
  const [presentMedSpecify, setPresentMedSpecify] = useState("");
  const [foodDrugAllergy, setFoodDrugAllergy] = useState(patient.allergies || "");

  function toggle(setFn) {
    return (label) => setFn((prev) => ({ ...prev, [label]: !prev[label] }));
  }

  function handlePrint(e) {
    setPrintExam(e);
    setTimeout(() => window.print(), 60);
  }

  useEffect(() => {
    function afterPrint() { setPrintExam(null); }
    window.addEventListener("afterprint", afterPrint);
    return () => window.removeEventListener("afterprint", afterPrint);
  }, []);

  function resetAndSave() {
    if (saving) return;
    const examData = {
      classification, classificationOther,
      lastName: lastName.trim(), firstName: firstName.trim(), middleName: middleName.trim(),
      occupation: occupation.trim(), company: company.trim(), mobile: mobile.trim(),
      gender, birthDate, civilStatus, address: address.trim(),
      symptomChecks, pastChecks, pastOthers: pastOthers.trim(),
      hospitalized, hospYear: hospYear.trim(), hospReason: hospReason.trim(),
      familyChecks, familyCancer, familyCancerType: familyCancerType.trim(), familyOthers: familyOthers.trim(),
      smoke, smokeAmount: smokeAmount.trim(), smokeStoppedSince: smokeStoppedSince.trim(),
      alcohol, alcoholFrequency, alcoholYears: alcoholYears.trim(), alcoholKind: alcoholKind.trim(),
      lmp, pregnant, pregnancyProblems: pregnancyProblems.trim(),
      presentMed, presentMedSpecify: presentMedSpecify.trim(), foodDrugAllergy: foodDrugAllergy.trim(),
    };
    run(() => onAddExam(examData), () => setShowForm(false));
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}>
        <button style={styles.primaryBtn} onClick={() => setShowForm((s) => !s)}>
          <Plus size={15} /> New physical exam report
        </button>
      </div>

      {showForm && (
        <div style={styles.card}>
          <div style={{ fontSize: 11.5, color: "#5B6B68", marginBottom: 14 }}>
            Gender, birth date, mobile, address, and allergies are pre-filled from {patient.name}'s record —
            check everything below before printing.
          </div>

          <div style={{ fontSize: 12.5, fontWeight: 700, color: "#12312D", marginBottom: 6 }}>Classification</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
            {["Pre-Employment", "Annual", "School", "Others"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setClassification(c)}
                style={{ ...styles.pillToggle, ...(classification === c ? styles.pillToggleActive : {}) }}
              >
                {c}
              </button>
            ))}
            {classification === "Others" && (
              <input style={{ ...styles.input, width: 180 }} value={classificationOther} onChange={(e) => setClassificationOther(e.target.value)} placeholder="Specify" />
            )}
          </div>

          <div style={{ fontSize: 12.5, fontWeight: 700, color: "#12312D", marginBottom: 6 }}>General information</div>
          <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
            <Field label="Last name" style={{ flex: 1 }}><input style={styles.input} value={lastName} onChange={(e) => setLastName(e.target.value)} /></Field>
            <Field label="First name" style={{ flex: 1 }}><input style={styles.input} value={firstName} onChange={(e) => setFirstName(e.target.value)} /></Field>
            <Field label="Middle name" style={{ flex: 1 }}><input style={styles.input} value={middleName} onChange={(e) => setMiddleName(e.target.value)} /></Field>
          </div>
          <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
            <Field label="Occupation" style={{ flex: 1 }}><input style={styles.input} value={occupation} onChange={(e) => setOccupation(e.target.value)} /></Field>
            <Field label="Company" style={{ flex: 1 }}><input style={styles.input} value={company} onChange={(e) => setCompany(e.target.value)} /></Field>
          </div>
          <div style={{ display: "flex", gap: 10, marginBottom: 8 }}>
            <Field label="Mobile no." style={{ flex: 1 }}><input style={styles.input} value={mobile} onChange={(e) => setMobile(e.target.value)} /></Field>
            <Field label="Gender" style={{ flex: 1 }}>
              <select style={styles.input} value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="">—</option>
                <option>Male</option>
                <option>Female</option>
              </select>
            </Field>
            <Field label="Birth date" style={{ flex: 1 }}><input type="date" style={styles.input} value={birthDate} onChange={(e) => setBirthDate(e.target.value)} /></Field>
            <Field label="Civil status" style={{ flex: 1 }}>
              <select style={styles.input} value={civilStatus} onChange={(e) => setCivilStatus(e.target.value)}>
                <option value="">—</option>
                <option>Single</option>
                <option>Married</option>
                <option>Widowed</option>
                <option>Separated</option>
              </select>
            </Field>
          </div>
          <Field label="Address"><input style={styles.input} value={address} onChange={(e) => setAddress(e.target.value)} /></Field>

          <div style={{ fontSize: 12.5, fontWeight: 700, color: "#12312D", margin: "16px 0 6px" }}>
            Medical history — do you have or had in the past any of the following?
          </div>
          <CheckGroup items={SYMPTOM_CHECKLIST} checked={symptomChecks} onToggle={toggle(setSymptomChecks)} columns={3} />

          <div style={{ fontSize: 12.5, fontWeight: 700, color: "#12312D", margin: "16px 0 6px" }}>
            Diagnosed conditions
          </div>
          <CheckGroup items={PAST_HISTORY_CHECKLIST} checked={pastChecks} onToggle={toggle(setPastChecks)} columns={3} />
          <div style={{ display: "flex", gap: 10, marginTop: 8, alignItems: "flex-end" }}>
            <Field label="Others" style={{ flex: 1 }}><input style={styles.input} value={pastOthers} onChange={(e) => setPastOthers(e.target.value)} /></Field>
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 10, alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ fontSize: 12.5 }}>Have you been hospitalized before?</span>
            <YesNo value={hospitalized} onChange={setHospitalized} />
            {hospitalized === "YES" && (
              <>
                <input style={{ ...styles.input, width: 100 }} value={hospYear} onChange={(e) => setHospYear(e.target.value)} placeholder="Year" />
                <input style={{ ...styles.input, width: 200 }} value={hospReason} onChange={(e) => setHospReason(e.target.value)} placeholder="Reason" />
              </>
            )}
          </div>

          <div style={{ display: "flex", gap: 24, marginTop: 18, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 260 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "#12312D", marginBottom: 6 }}>
                Family history — any member suffering from:
              </div>
              <CheckGroup items={FAMILY_HISTORY_CHECKLIST} checked={familyChecks} onToggle={toggle(setFamilyChecks)} columns={1} />
              <label style={styles.checkItem}>
                <input type="checkbox" checked={familyCancer} onChange={() => setFamilyCancer((v) => !v)} style={{ marginTop: 2 }} />
                <span>Cancer (what type?)</span>
              </label>
              {familyCancer && (
                <input style={{ ...styles.input, marginBottom: 8 }} value={familyCancerType} onChange={(e) => setFamilyCancerType(e.target.value)} placeholder="Type" />
              )}
              <Field label="Others"><input style={styles.input} value={familyOthers} onChange={(e) => setFamilyOthers(e.target.value)} /></Field>
            </div>

            <div style={{ flex: 1, minWidth: 260 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "#12312D", marginBottom: 6 }}>Social history</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 12.5, width: 90 }}>Smoke?</span>
                <YesNo value={smoke} onChange={setSmoke} />
              </div>
              {smoke === "YES" && (
                <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                  <input style={styles.input} value={smokeAmount} onChange={(e) => setSmokeAmount(e.target.value)} placeholder="Sticks/packs per day" />
                  <input style={styles.input} value={smokeStoppedSince} onChange={(e) => setSmokeStoppedSince(e.target.value)} placeholder="Stopped since (if any)" />
                </div>
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 12.5, width: 90 }}>Alcohol?</span>
                <YesNo value={alcohol} onChange={setAlcohol} />
              </div>
              {alcohol === "YES" && (
                <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                  <select style={{ ...styles.input, width: 110 }} value={alcoholFrequency} onChange={(e) => setAlcoholFrequency(e.target.value)}>
                    <option>Daily</option>
                    <option>Weekly</option>
                    <option>Once</option>
                  </select>
                  <input style={{ ...styles.input, width: 110 }} value={alcoholYears} onChange={(e) => setAlcoholYears(e.target.value)} placeholder="No. of years" />
                  <input style={{ ...styles.input, flex: 1 }} value={alcoholKind} onChange={(e) => setAlcoholKind(e.target.value)} placeholder="What kind" />
                </div>
              )}
            </div>
          </div>

          <div style={{ display: "flex", gap: 24, marginTop: 18, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 260 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "#12312D", marginBottom: 6 }}>OB-GYNE history</div>
              <Field label="Last menstrual period (1st day)"><input type="date" style={styles.input} value={lmp} onChange={(e) => setLmp(e.target.value)} /></Field>
              <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "8px 0" }}>
                <span style={{ fontSize: 12.5, width: 90 }}>Pregnant?</span>
                <YesNo value={pregnant} onChange={setPregnant} />
              </div>
              <Field label="Problems in previous pregnancy"><input style={styles.input} value={pregnancyProblems} onChange={(e) => setPregnancyProblems(e.target.value)} /></Field>
            </div>
            <div style={{ flex: 1, minWidth: 260 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "#12312D", marginBottom: 6 }}>Medication history</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 12.5 }}>Present medication/treatment?</span>
                <YesNo value={presentMed} onChange={setPresentMed} />
              </div>
              {presentMed === "YES" && (
                <Field label="Please specify"><input style={styles.input} value={presentMedSpecify} onChange={(e) => setPresentMedSpecify(e.target.value)} /></Field>
              )}
              <Field label="Food/drug allergy"><input style={styles.input} value={foodDrugAllergy} onChange={(e) => setFoodDrugAllergy(e.target.value)} /></Field>
            </div>
          </div>

          <button style={{ ...styles.primaryBtn, justifyContent: "center", marginTop: 18, ...(saving ? styles.btnBusy : {}) }} onClick={resetAndSave} disabled={saving}>
            {saving ? "Saving…" : <><Check size={15} /> Save exam report</>}
          </button>
        </div>
      )}

      <SectionCard title="Physical exam reports on file">
        {exams.length === 0 ? (
          <EmptyState text="No physical exam reports yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {exams.map((e) => (
              <div key={e.id} style={styles.entryCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={styles.entryDate}>{fmtDateTime(e.date)} · {e.provider}</div>
                  <button style={styles.linkBtn} onClick={() => handlePrint(e)}>
                    <FileText size={13} /> Print
                  </button>
                </div>
                <div style={{ fontSize: 13.5, color: "#12312D", marginTop: 4 }}>
                  {e.classification === "Others" ? e.classificationOther || "Others" : e.classification}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <div id="exam-print-area">
        {printExam && <PrintableExam exam={printExam} patient={patient} clinicInfo={clinicInfo} provider={printExam.provider || provider} />}
      </div>
    </div>
  );
}

function PrintChecklist({ items, checked }) {
  return (
    <div style={printStyles.checkGrid}>
      {items.map((label) => (
        <div key={label} style={printStyles.checkLine}>
          <span>{checked[label] ? "☑" : "☐"}</span> {label}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Printable Physical Exam Report (matches clinic template) ---------------- */
function PrintableExam({ exam, patient, clinicInfo, provider }) {
  const issueDate = new Date(exam.date || Date.now());
  return (
    <div style={printStyles.page}>
      <div style={printStyles.examHeader}>
        <div style={printStyles.clinicName}>{clinicInfo.name}</div>
        <div style={printStyles.clinicSub}>{clinicInfo.address}</div>
        <div style={printStyles.clinicSub}>Mobile No. {clinicInfo.phone}</div>
      </div>

      <div style={printStyles.certTitle}>
        <span style={{ borderBottom: "2px solid #111", paddingBottom: 2 }}>MEDICAL EXAMINATION REPORT</span>
      </div>

      <div style={{ textAlign: "right", fontSize: 12.5, margin: "10px 0" }}>
        <b>Date:</b> <Blank minWidth={140}>{fmtDate(issueDate)}</Blank>
      </div>

      <div style={{ fontSize: 12.5, fontWeight: 700 }}>CLASSIFICATION:</div>
      <div style={{ fontSize: 12.5, margin: "4px 0 14px" }}>
        {["Pre-Employment", "Annual", "School"].map((c) => (
          <span key={c} style={{ marginRight: 18 }}>
            {exam.classification === c ? "☑" : "☐"} {c}
          </span>
        ))}
        <span>☐ Others: <Blank minWidth={140}>{exam.classification === "Others" ? exam.classificationOther : ""}</Blank></span>
      </div>

      <div style={{ fontSize: 12.5, fontWeight: 700, borderTop: "1px solid #333", paddingTop: 8 }}>GENERAL INFORMATION</div>
      <div style={{ display: "flex", gap: 20, marginTop: 10 }}>
        <div style={{ flex: 1 }}>
          <Blank minWidth={"100%"}>{exam.lastName}</Blank>
          <div style={printStyles.captionLabel}>Last Name</div>
        </div>
        <div style={{ flex: 1 }}>
          <Blank minWidth={"100%"}>{exam.firstName}</Blank>
          <div style={printStyles.captionLabel}>First Name</div>
        </div>
        <div style={{ flex: 1 }}>
          <Blank minWidth={"100%"}>{exam.middleName}</Blank>
          <div style={printStyles.captionLabel}>Middle Name</div>
        </div>
      </div>
      <div style={{ fontSize: 12.5, marginTop: 10 }}>
        Occupation: <Blank minWidth={220}>{exam.occupation}</Blank> &nbsp; Company: <Blank minWidth={220}>{exam.company}</Blank>
      </div>
      <div style={{ fontSize: 12.5, marginTop: 8 }}>
        Mobile No.: <Blank minWidth={140}>{exam.mobile}</Blank> &nbsp;
        Gender: {exam.gender === "Male" ? "☑" : "☐"} Male &nbsp; {exam.gender === "Female" ? "☑" : "☐"} Female &nbsp;
        Birth Date: <Blank minWidth={110}>{fmtDate(exam.birthDate)}</Blank> &nbsp;
        Civil Status: <Blank minWidth={100}>{exam.civilStatus}</Blank>
      </div>
      <div style={{ fontSize: 12.5, marginTop: 8 }}>
        Address: <Blank minWidth={"70%"}>{exam.address}</Blank>
      </div>

      <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 16 }}>MEDICAL HISTORY</div>
      <div style={{ fontSize: 12, marginBottom: 6 }}>Do you have or had in the past any of the following?</div>
      <PrintChecklist items={SYMPTOM_CHECKLIST} checked={exam.symptomChecks || {}} />

      <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 16 }}>MEDICAL HISTORY</div>
      <div style={{ display: "flex", gap: 20 }}>
        <div style={{ flex: 2 }}>
          <PrintChecklist items={PAST_HISTORY_CHECKLIST} checked={exam.pastChecks || {}} />
          <div style={printStyles.checkLine}>☐ Others: <Blank minWidth={140}>{exam.pastOthers}</Blank></div>
        </div>
        <div style={{ flex: 1, fontSize: 12 }}>
          <div>Have you been hospitalized before?</div>
          <div style={{ margin: "4px 0" }}>
            {exam.hospitalized === "NO" ? "☑" : "☐"} NO &nbsp; {exam.hospitalized === "YES" ? "☑" : "☐"} YES
          </div>
          <div>Year: <Blank minWidth={90}>{exam.hospYear}</Blank></div>
          <div style={{ marginTop: 4 }}>Reason: <Blank minWidth={90}>{exam.hospReason}</Blank></div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 20, marginTop: 16 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700 }}>FAMILY HISTORY</div>
          <div style={{ fontSize: 12, marginBottom: 4 }}>Any member of the family suffering from the following;</div>
          <PrintChecklist items={FAMILY_HISTORY_CHECKLIST} checked={exam.familyChecks || {}} />
          <div style={printStyles.checkLine}>{exam.familyCancer ? "☑" : "☐"} Cancer (what type?) <Blank minWidth={130}>{exam.familyCancerType}</Blank></div>
          <div style={printStyles.checkLine}>☐ Others: <Blank minWidth={160}>{exam.familyOthers}</Blank></div>
        </div>
        <div style={{ flex: 1, fontSize: 12 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700 }}>SOCIAL HISTORY</div>
          <div style={{ marginTop: 4 }}>Do you smoke? {exam.smoke === "NO" ? "☑" : "☐"} NO &nbsp; {exam.smoke === "YES" ? "☑" : "☐"} YES</div>
          <div>Sticks/Packs per day: <Blank minWidth={80}>{exam.smokeAmount}</Blank></div>
          <div>Stopped since: <Blank minWidth={80}>{exam.smokeStoppedSince}</Blank></div>
          <div style={{ marginTop: 8 }}>
            Do you take alcohol drinks? {exam.alcohol === "NO" ? "☑" : "☐"} NO &nbsp; {exam.alcohol === "YES" ? "☑" : "☐"} YES
          </div>
          <div>{exam.alcohol === "YES" ? exam.alcoholFrequency : ""} &nbsp; No. of years: <Blank minWidth={60}>{exam.alcoholYears}</Blank></div>
          <div>What kind: <Blank minWidth={120}>{exam.alcoholKind}</Blank></div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 20, marginTop: 16 }}>
        <div style={{ flex: 1, fontSize: 12 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700 }}>OB-GYNE HISTORY</div>
          <div style={{ marginTop: 4 }}>Last Menstrual Period (1st day cycle): <Blank minWidth={110}>{fmtDate(exam.lmp)}</Blank></div>
          <div>Pregnant? {exam.pregnant === "NO" ? "☑" : "☐"} NO &nbsp; {exam.pregnant === "YES" ? "☑" : "☐"} YES</div>
          <div>Problems in previous pregnancy: <Blank minWidth={160}>{exam.pregnancyProblems}</Blank></div>
        </div>
        <div style={{ flex: 1, fontSize: 12 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700 }}>MEDICATION HISTORY</div>
          <div style={{ marginTop: 4 }}>
            Present Medication/Treatment: {exam.presentMed === "YES" ? "☑" : "☐"} YES Please specify: <Blank minWidth={140}>{exam.presentMedSpecify}</Blank>
          </div>
          <div style={{ marginTop: 4 }}>Food/Drug Allergy: <Blank minWidth={160}>{exam.foodDrugAllergy}</Blank></div>
        </div>
      </div>

      <p style={{ fontSize: 12, marginTop: 22, lineHeight: 1.7, textAlign: "justify" }}>
        "I hereby permit <b>{clinicInfo.name}</b> and the undersigned physician/s to furnish such information
        pertaining to my health status and other pertinent medical findings and by doing so, do hereby release
        them from legal responsibility. I hereby certify that my medical history contained above is true, and
        any false statement will disqualify me from employment."
      </p>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 30 }}>
        <div style={printStyles.signatureBlock}>
          <div style={printStyles.signatureLine}>{exam.lastName || exam.firstName ? `${exam.firstName} ${exam.middleName} ${exam.lastName}`.replace(/\s+/g, " ").trim() : patient.name}</div>
          <div style={{ fontSize: 11 }}>Signature over Printed Name</div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Printable Medical Certificate (matches clinic template) ---------------- */
function PrintableMedCert({ cert, patient, clinicInfo, provider }) {
  const age = calcAge(patient.dob);
  const issueDate = new Date(cert.date || Date.now());
  return (
    <div style={printStylesHalf.page}>
      <div style={{ display: "flex", alignItems: "center", borderBottom: "2.5px solid #0F5E56", paddingBottom: 9, marginBottom: 11 }}>
        <div style={printStylesHalf.logoCircle}>
          <Stethoscope size={28} color="#0F5E56" />
        </div>
        <div style={{ flex: 1, textAlign: "center", minWidth: 0 }}>
          <div style={printStylesHalf.clinicName}>{clinicInfo.name}</div>
          <div style={printStylesHalf.clinicSub}>{clinicInfo.address}</div>
          <div style={printStylesHalf.clinicSub}>{clinicInfo.phone}</div>
        </div>
        <div style={{ width: 54, flexShrink: 0 }} />
      </div>

      <div style={{ textAlign: "right", fontSize: 16, margin: "8px 0 12px" }}>
        <b>Date:</b> <Blank minWidth={170}>{cert.blank ? "" : fmtDate(issueDate)}</Blank>
      </div>

      <div style={printStylesHalf.certTitle}>MEDICAL CERTIFICATE</div>

      <div style={{ fontSize: 18, marginTop: 12, lineHeight: 1.6 }}>
        <p style={{ margin: "0 0 6px" }}>To whom it may concern:</p>
        <p style={{ textIndent: "1.5em", margin: 0 }}>
          This is to certify that <Blank minWidth={260}>{patient.name}</Blank>,{" "}
          <Blank minWidth={48}>{age !== null ? age : ""}</Blank> years of age,{" "}
          <Blank minWidth={75}>{patient.sex || ""}</Blank> (sex), currently residing in{" "}
          <Blank minWidth={300}>{patient.address || ""}</Blank> consulted and was examined on{" "}
          <Blank minWidth={150}>{cert.blank ? "" : fmtDate(cert.examDate)}</Blank> at {clinicInfo.name} for{" "}
          <Blank minWidth={300}>{cert.reason || ""}</Blank>.
        </p>
      </div>

      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>Assessment/Impression:</div>
        <div style={printStylesHalf.ruledBlock}>{cert.assessment || ""}</div>
      </div>

      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>Recommendation/s:</div>
        <div style={printStylesHalf.ruledBlock}>{cert.recommendation || ""}</div>
      </div>

      <p style={{ fontSize: 11, color: "#444", marginTop: 14, lineHeight: 1.35 }}>
        This certificate is being issued upon the request of the above-mentioned name for whatever
        purpose it may serve, excluding legal matters.
      </p>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 24 }}>
        <div style={printStylesHalf.signatureBlock}>
          <div style={printStylesHalf.signatureLine}>{provider}</div>
          <div style={{ fontSize: 14 }}>Medical Doctor</div>
          <div style={{ fontSize: 14 }}>License No. {licenseFor(provider) || "__________"}</div>
        </div>
      </div>
      {cert.signedBy && (
        <div style={{ fontSize: 13, color: "#0F5E56", marginTop: 6, textAlign: "right" }}>
          Electronically signed by {cert.signedBy} — {fmtDateTime(cert.signedAt)}
        </div>
      )}

      <div style={{ fontSize: 14, fontWeight: 700, marginTop: 16 }}>*Not valid without dry seal</div>
    </div>
  );
}

/* ---------------- Laboratory & Diagnostic Request section ---------------- */
function LabChecklistFields({ checks, onToggle, detailChecks, onToggleDetail, detailText, onDetailTextChange, columns = 3 }) {
  return (
    <div>
      <CheckGroup items={LAB_TEST_CHECKLIST} checked={checks} onToggle={onToggle} columns={columns} />
      <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
        {LAB_TEST_WITH_DETAIL.map((label) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <label style={{ ...styles.checkItem, padding: 0, width: 100, flexShrink: 0 }}>
              <input type="checkbox" checked={!!detailChecks[label]} onChange={() => onToggleDetail(label)} style={{ marginTop: 2 }} />
              <span>{label}</span>
            </label>
            <input
              style={styles.input}
              value={detailText[label] || ""}
              onChange={(e) => onDetailTextChange(label, e.target.value)}
              placeholder={label === "Others" ? "Specify" : "e.g. area / view / type"}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function LabTemplateManager({ labTemplates, persistLabTemplates, onClose, showToast }) {
  const [editingId, setEditingId] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [label, setLabel] = useState("");
  const [checks, setChecks] = useState({});
  const [detailChecks, setDetailChecks] = useState({});
  const [detailText, setDetailText] = useState({});

  function resetEditor() {
    setLabel(""); setChecks({}); setDetailChecks({}); setDetailText({});
    setEditingId(null); setShowEditor(false);
  }

  function startAdd() {
    resetEditor();
    setShowEditor(true);
  }

  function startEdit(tpl) {
    setLabel(tpl.label);
    setChecks(Object.fromEntries(tpl.tests.map((t) => [t, true])));
    setDetailChecks(Object.fromEntries(tpl.details.map((d) => [d.label, true])));
    setDetailText(Object.fromEntries(tpl.details.map((d) => [d.label, d.detail])));
    setEditingId(tpl.id);
    setShowEditor(true);
  }

  async function saveTemplate() {
    const tests = LAB_TEST_CHECKLIST.filter((t) => checks[t]);
    const details = LAB_TEST_WITH_DETAIL.filter((t) => detailChecks[t]).map((t) => ({ label: t, detail: (detailText[t] || "").trim() }));
    if (!label.trim() || (tests.length === 0 && details.length === 0)) return;
    const entry = { id: editingId || uid("labtpl"), label: label.trim(), tests, details };
    const next = editingId ? labTemplates.map((t) => (t.id === editingId ? entry : t)) : [...labTemplates, entry];
    await persistLabTemplates(next);
    showToast(editingId ? "Template updated" : "Template saved");
    resetEditor();
  }

  async function removeTemplate(id) {
    await persistLabTemplates(labTemplates.filter((t) => t.id !== id));
    showToast("Template removed");
  }

  return (
    <Modal title="Lab & diagnostic templates" onClose={onClose}>
      {!showEditor ? (
        <>
          <button style={{ ...styles.primaryBtn, justifyContent: "center", width: "100%", marginBottom: 14 }} onClick={startAdd}>
            <Plus size={15} /> New template
          </button>
          {labTemplates.length === 0 ? (
            <EmptyState text="No templates yet — create one above." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {labTemplates.map((tpl) => (
                <div key={tpl.id} style={styles.patientRow}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: "#12312D" }}>{tpl.label}</div>
                    <div style={{ fontSize: 12, color: "#5B6B68" }}>{tpl.tests.length + tpl.details.length} items</div>
                  </div>
                  <button style={styles.iconBtn} onClick={() => startEdit(tpl)} aria-label="Edit"><Pencil size={14} /></button>
                  <button style={styles.iconBtn} onClick={() => removeTemplate(tpl.id)} aria-label="Remove"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <Field label="Template name">
            <input style={styles.input} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Annual Physical Panel, Pre-Employment" />
          </Field>
          <div style={{ marginTop: 10 }}>
            <LabChecklistFields
              checks={checks}
              onToggle={(l) => setChecks((p) => ({ ...p, [l]: !p[l] }))}
              detailChecks={detailChecks}
              onToggleDetail={(l) => setDetailChecks((p) => ({ ...p, [l]: !p[l] }))}
              detailText={detailText}
              onDetailTextChange={(l, v) => setDetailText((p) => ({ ...p, [l]: v }))}
              columns={2}
            />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <button style={{ ...styles.primaryBtn, justifyContent: "center" }} onClick={saveTemplate}>
              <Check size={15} /> {editingId ? "Save changes" : "Save template"}
            </button>
            <button style={{ ...styles.linkBtn, padding: "9px 14px" }} onClick={resetEditor}>Cancel</button>
          </div>
        </>
      )}
    </Modal>
  );
}

function LabRequestSection({ labRequests, onAddLabRequest, onEditLabRequest, patient, clinicInfo, provider, autoOpen, onAutoOpened, labTemplates, persistLabTemplates, showToast, userRole, onSignDocument, hasPinSet }) {
  const [saving, run] = useSaveGuard();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [checks, setChecks] = useState({});
  const [detailChecks, setDetailChecks] = useState({}); // Xray/Ultrasound/CT-Scan/Others -> bool
  const [detailText, setDetailText] = useState({}); // Xray/Ultrasound/CT-Scan/Others -> free text
  const [printLab, setPrintLab] = useState(null);
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const [signingId, setSigningId] = useState(null);

  useEffect(() => {
    if (autoOpen) {
      setShowForm(true);
      onAutoOpened && onAutoOpened();
    }
  }, [autoOpen]);

  function toggleCheck(label) {
    setChecks((prev) => ({ ...prev, [label]: !prev[label] }));
  }
  function toggleDetail(label) {
    setDetailChecks((prev) => ({ ...prev, [label]: !prev[label] }));
  }

  function resetForm() {
    setChecks({});
    setDetailChecks({});
    setDetailText({});
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(l) {
    setChecks(Object.fromEntries(l.tests.map((t) => [t, true])));
    setDetailChecks(Object.fromEntries(l.details.map((d) => [d.label, true])));
    setDetailText(Object.fromEntries(l.details.map((d) => [d.label, d.detail || ""])));
    setEditingId(l.id);
    setShowForm(true);
  }

  // Applying a template adds to whatever's already checked (so two templates can be combined),
  // rather than clearing the rest of the form.
  function applyTemplate(tpl) {
    setChecks((prev) => ({ ...prev, ...Object.fromEntries(tpl.tests.map((t) => [t, true])) }));
    setDetailChecks((prev) => ({ ...prev, ...Object.fromEntries(tpl.details.map((d) => [d.label, true])) }));
    setDetailText((prev) => ({ ...prev, ...Object.fromEntries(tpl.details.map((d) => [d.label, d.detail])) }));
  }

  function handlePrint(l) {
    setPrintLab(l);
    setTimeout(() => window.print(), 60);
  }

  useEffect(() => {
    function afterPrint() { setPrintLab(null); }
    window.addEventListener("afterprint", afterPrint);
    return () => window.removeEventListener("afterprint", afterPrint);
  }, []);

  function saveRequest() {
    const testsChecked = LAB_TEST_CHECKLIST.filter((t) => checks[t]);
    const detailsChecked = LAB_TEST_WITH_DETAIL.filter((t) => detailChecks[t]).map((t) => ({ label: t, detail: (detailText[t] || "").trim() }));
    if (saving || (testsChecked.length === 0 && detailsChecked.length === 0)) return;
    run(() => (editingId ? onEditLabRequest(editingId, { tests: testsChecked, details: detailsChecked }) : onAddLabRequest({ tests: testsChecked, details: detailsChecked })), resetForm);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 10 }}>
        <button style={styles.linkBtn} onClick={() => setShowTemplateManager(true)}>
          <ClipboardList size={13} /> Manage templates
        </button>
        <button style={styles.primaryBtn} onClick={() => (showForm ? resetForm() : setShowForm(true))}>
          <Plus size={15} /> New lab &amp; diagnostic request
        </button>
      </div>

      {showTemplateManager && (
        <LabTemplateManager
          labTemplates={labTemplates}
          persistLabTemplates={persistLabTemplates}
          onClose={() => setShowTemplateManager(false)}
          showToast={showToast}
        />
      )}

      {showForm && (
        <div style={styles.card}>
          <div style={{ fontSize: 11.5, color: "#5B6B68", marginBottom: 12 }}>
            Check everything being requested for {patient.name}. Name, address, and age/sex print automatically.
          </div>
          {labTemplates.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: "#12312D", marginBottom: 6 }}>Use a template</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {labTemplates.map((tpl) => (
                  <button key={tpl.id} type="button" style={styles.pillToggle} onClick={() => applyTemplate(tpl)}>
                    {tpl.label} ({tpl.tests.length + tpl.details.length})
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 11, color: "#8A9793", marginTop: 6 }}>
                Adds to what's already checked — combine more than one template if needed.
              </div>
            </div>
          )}
          <LabChecklistFields
            checks={checks}
            onToggle={toggleCheck}
            detailChecks={detailChecks}
            onToggleDetail={toggleDetail}
            detailText={detailText}
            onDetailTextChange={(l, v) => setDetailText((prev) => ({ ...prev, [l]: v }))}
            columns={3}
          />
          <button style={{ ...styles.primaryBtn, justifyContent: "center", marginTop: 14, ...(saving ? styles.btnBusy : {}) }} onClick={saveRequest} disabled={saving}>
            {saving ? "Saving…" : <><Check size={15} /> {editingId ? "Save changes" : "Save request"}</>}
          </button>
          {editingId && (
            <button style={{ ...styles.linkBtn, padding: "9px 14px", marginTop: 8 }} onClick={resetForm}>Cancel</button>
          )}
        </div>
      )}

      <SectionCard title="Lab & diagnostic requests on file">
        {labRequests.length === 0 ? (
          <EmptyState text="No lab or diagnostic requests yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {labRequests.map((l) => (
              <div key={l.id} style={styles.entryCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={styles.entryDate}>{fmtDateTime(l.date)} · {l.provider}</div>
                  <div style={{ display: "flex", gap: 10 }}>
                    {canEditClinical(userRole) && (
                      <button style={styles.linkBtn} onClick={() => startEdit(l)}>
                        <Pencil size={12} /> Edit
                      </button>
                    )}
                    {canSignDocuments(userRole) && !l.signedBy && (
                      <button style={styles.linkBtn} onClick={() => setSigningId(l.id)}>
                        <Check size={13} /> Sign
                      </button>
                    )}
                    <button style={styles.linkBtn} onClick={() => handlePrint(l)}>
                      <FileText size={13} /> Print
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: "#12312D", marginTop: 4 }}>
                  {[...l.tests, ...l.details.map((d) => (d.detail ? `${d.label}: ${d.detail}` : d.label))].join(", ")}
                </div>
                {l.signedBy && <div style={{ marginTop: 6 }}><SignedBadge signedBy={l.signedBy} signedAt={l.signedAt} /></div>}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {signingId && (
        <SignDocumentModal
          docLabel="lab & diagnostic request"
          hasPinSet={hasPinSet}
          onClose={() => setSigningId(null)}
          onConfirm={(pin) => onSignDocument("labRequests", signingId, pin)}
        />
      )}

      <div id="lab-print-area">
        {printLab && <PrintableLabRequest lab={printLab} patient={patient} clinicInfo={clinicInfo} provider={printLab.provider || provider} />}
      </div>
    </div>
  );
}

/* ---------------- Printable Lab & Diagnostic Request (matches clinic template) ---------------- */
function PrintableLabRequest({ lab, patient, clinicInfo, provider }) {
  const age = calcAge(patient.dob);
  const issueDate = new Date(lab.date || Date.now());
  const checkedSet = new Set(lab.tests);
  const detailMap = Object.fromEntries((lab.details || []).map((d) => [d.label, d.detail]));
  // Prints only what was actually ordered (no empty boxes to tick). The page size, header,
  // patient lines and signature are unchanged. A short order gets one larger column; a longer
  // one steps down to two columns and smaller type so it still fits the same page.
  const items = [
    ...LAB_TEST_CHECKLIST.filter((t) => checkedSet.has(t)),
    ...LAB_TEST_WITH_DETAIL.filter((label) => detailChecked(detailMap, label)).map((label) => {
      const detail = (detailMap[label] || "").trim();
      if (label === "Others") return detail || "Others";
      return detail ? `${label}: ${detail}` : label;
    }),
  ];
  const tier = getLabListTier(items.length);
  const perCol = tier.cols === 1 ? items.length : Math.ceil(items.length / 2);
  const listCols = tier.cols === 1 ? [items] : [items.slice(0, perCol), items.slice(perCol)];

  return (
    <div style={printStylesLabA6.page}>
      <div style={printStylesLabA6.headerRow}>
        <div style={printStylesLabA6.logoCircle}>
          <Stethoscope size={18} color="#0F5E56" />
        </div>
        <div style={printStylesLabA6.headerTextCol}>
          <div style={printStylesLabA6.clinicName}>{clinicInfo.name}</div>
          <div style={printStylesLabA6.clinicSub}>{clinicInfo.address}</div>
          <div style={printStylesLabA6.clinicSub}>{clinicInfo.phone}</div>
        </div>
        <div style={printStylesLabA6.headerSpacer} />
      </div>

      <div style={printStylesLabA6.title}>LABORATORY AND DIAGNOSTIC REQUEST</div>

      <div style={printStylesLabA6.fieldLine}>
        <b>Name:</b> {patient.name} &nbsp; <b>Date:</b> {fmtDate(issueDate)}
      </div>
      <div style={printStylesLabA6.fieldLine}>
        <b>Address:</b> {patient.address || ""}
      </div>
      <div style={printStylesLabA6.fieldLine}>
        <b>Age/Sex:</b> {age !== null ? `${age}` : ""}{age !== null && patient.sex ? " / " : ""}{(patient.sex || "").slice(0, 1)}
      </div>

      <div style={printStylesLabA6.listWrap}>
        {listCols.map((col, ci) => (
          <div key={ci} style={{ ...printStylesLabA6.listCol, fontSize: tier.font, lineHeight: tier.line, gap: tier.gap }}>
            {col.map((text, i) => (
              <div key={i} style={printStylesLabA6.listRow}>• {text}</div>
            ))}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 6 }}>
        <div style={printStylesLabA6.signatureBlock}>
          <div style={printStylesLabA6.signatureLine}>{provider}, MD</div>
          <div style={{ fontSize: 10.5 }}>License No. {licenseFor(provider) || "_____________"}</div>
        </div>
      </div>
      {lab.signedBy && (
        <div style={{ fontSize: 8.5, color: "#0F5E56", marginTop: 6, textAlign: "right" }}>
          Signed by {lab.signedBy} — {fmtDateTime(lab.signedAt)}
        </div>
      )}
    </div>
  );
}
function detailChecked(detailMap, label) {
  return Object.prototype.hasOwnProperty.call(detailMap, label);
}
// Picks the type size and column count for the printed order from how many items were ordered.
function getLabListTier(n) {
  if (n <= 12) return { cols: 1, font: 15, line: 1.25, gap: 5 };
  if (n <= 24) return { cols: 2, font: 13, line: 1.2, gap: 4 };
  if (n <= 36) return { cols: 2, font: 11.5, line: 1.2, gap: 2 };
  return { cols: 2, font: 11, line: 1.2, gap: 0 };
}


/* ---------------- Blank Forms (printable blank prescription / certificate / lab request) ---------------- */
function BlankFormsPage({ clinicInfo }) {
  const [printing, setPrinting] = useState(null);
  function doPrint(kind) {
    setPrinting(kind);
    setTimeout(() => window.print(), 60);
  }
  useEffect(() => {
    function afterPrint() { setPrinting(null); }
    window.addEventListener("afterprint", afterPrint);
    return () => window.removeEventListener("afterprint", afterPrint);
  }, []);
  const forms = [
    { kind: "rx", title: "Prescription", desc: "Blank Rx pad: clinic header, patient lines, Rx and open writing space, follow-up and signature. Prints on 5 x 7 in." },
    { kind: "cert", title: "Medical Certificate", desc: "Blank certificate with fill-in blanks, Assessment/Impression and Recommendation lines, signature and dry-seal note. Prints on half an A4 sheet (landscape)." },
    { kind: "lab", title: "Laboratory & Diagnostic Request", desc: "Blank request with the full test checklist (tick boxes) plus Xray, Ultrasound, CT-Scan and Others lines. Prints on 4 x 6 in or A6." },
  ];
  return (
    <div>
      <div style={styles.pageHeader}>
        <h2 style={styles.h2}>Blank Forms</h2>
      </div>
      <div style={{ fontSize: 12.5, color: "#5B6B68", marginBottom: 14 }}>
        Print empty copies of the clinic forms to fill in by hand (for example when the computer is down or for a walk-in).
        Nothing here is saved to a patient record. Use the same printer settings as the normal forms.
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {forms.map((f) => (
          <div key={f.kind} style={styles.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{f.title}</div>
                <div style={{ fontSize: 12.5, color: "#5B6B68", marginTop: 3 }}>{f.desc}</div>
              </div>
              <button style={{ ...styles.primaryBtn, flexShrink: 0 }} onClick={() => doPrint(f.kind)}>
                <FileText size={15} /> Print blank
              </button>
            </div>
          </div>
        ))}
      </div>
      {printing === "rx" && <div id="rx-print-area"><PrintableBlankRx clinicInfo={clinicInfo} /></div>}
      {printing === "cert" && <div id="cert-print-area"><PrintableMedCert cert={{ blank: true }} patient={{}} clinicInfo={clinicInfo} provider="" /></div>}
      {printing === "lab" && <div id="lab-print-area"><PrintableBlankLab clinicInfo={clinicInfo} /></div>}
    </div>
  );
}

function PrintableBlankRx({ clinicInfo }) {
  return (
    <div style={printStylesRxA6.page}>
      <div style={printStylesRxA6.headerRow}>
        <div style={printStylesRxA6.logoCircle}>
          <Stethoscope size={17} color="#0F5E56" />
        </div>
        <div style={printStylesRxA6.headerTextCol}>
          <div style={printStylesRxA6.clinicName}>{clinicInfo.name}</div>
          <div style={printStylesRxA6.clinicSub}>{clinicInfo.address}</div>
          <div style={printStylesRxA6.clinicSub}>{clinicInfo.phone}</div>
        </div>
        <div style={printStylesRxA6.headerSpacer} />
      </div>
      <div style={printStylesRxA6.fieldsCol}>
        <div style={{ ...printStylesRxA6.fieldLine, display: "flex", gap: 8, alignItems: "flex-end" }}>
          <b>Name:</b><span style={{ flex: 1 }} />
          <b>Age/Sex:</b><span style={{ width: 46 }} />
          <b>Date:</b><span style={{ width: 62 }} />
        </div>
        <div style={printStylesRxA6.fieldLine}><b>Address:</b> &nbsp;</div>
        <div style={printStylesRxA6.fieldLine}><b>Wt:</b> &nbsp;</div>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: "#555", margin: "5px 0 6px" }}>
        R<span style={{ fontSize: "0.6em" }}>x</span>
      </div>
      <div style={{ height: "84mm" }} />
      <div style={printStylesRxA6.footerRow}>
        <div style={printStylesRxA6.followUp}>Follow-up: ________________, 20____</div>
        <div style={printStylesRxA6.signatureRow}>
          <div style={printStylesRxA6.signatureBlock}>
            <div style={printStylesRxA6.signatureSpace} />
            <div style={printStylesRxA6.signatureLine}>&nbsp;</div>
            <div style={{ fontSize: 9 }}>Medical Doctor</div>
            <div style={{ fontSize: 9 }}>License No. __________</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PrintableBlankLab({ clinicInfo }) {
  const items = [...LAB_TEST_CHECKLIST, ...LAB_TEST_WITH_DETAIL.map((l) => (l === "Others" ? "Others: ________" : `${l}: ________`))];
  const half = Math.ceil(items.length / 2);
  const cols = [items.slice(0, half), items.slice(half)];
  const blank = (w) => <span style={{ display: "inline-block", borderBottom: "1px solid #333", width: w, height: 12 }} />;
  return (
    <div style={printStylesLabA6.page}>
      <div style={printStylesLabA6.headerRow}>
        <div style={printStylesLabA6.logoCircle}>
          <Stethoscope size={18} color="#0F5E56" />
        </div>
        <div style={printStylesLabA6.headerTextCol}>
          <div style={printStylesLabA6.clinicName}>{clinicInfo.name}</div>
          <div style={printStylesLabA6.clinicSub}>{clinicInfo.address}</div>
          <div style={printStylesLabA6.clinicSub}>{clinicInfo.phone}</div>
        </div>
        <div style={printStylesLabA6.headerSpacer} />
      </div>
      <div style={printStylesLabA6.title}>LABORATORY AND DIAGNOSTIC REQUEST</div>
      <div style={printStylesLabA6.fieldLine}><b>Name:</b> {blank(150)} &nbsp;<b>Date:</b> {blank(56)}</div>
      <div style={printStylesLabA6.fieldLine}><b>Address:</b> {blank(222)}</div>
      <div style={printStylesLabA6.fieldLine}><b>Age/Sex:</b> {blank(80)}</div>
      <div style={printStylesLabA6.checklistWrap}>
        {cols.map((col, ci) => (
          <div key={ci} style={{ ...printStylesLabA6.checklistCol, fontSize: 10.5 }}>
            {col.map((t) => (
              <div key={t} style={printStylesLabA6.checkRow}>&#9633; {t}</div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 6 }}>
        <div style={printStylesLabA6.signatureBlock}>
          <div style={{ height: 14 }} />
          <div style={printStylesLabA6.signatureLine}>&nbsp;</div>
          <div style={{ fontSize: 10.5 }}>License No. _____________</div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Medications (editable, shared across the clinic) ---------------- */
/* ---------------- Online Registrations (from the public booking website) ---------------- */
function RegistrationsPage({ registrations, onApprove, onReject }) {
  const [busyId, setBusyId] = useState(null);

  async function approve(r) {
    setBusyId(r.id);
    await onApprove(r);
    setBusyId(null);
  }
  async function reject(r) {
    setBusyId(r.id);
    await onReject(r.id);
    setBusyId(null);
  }

  return (
    <div>
      <div style={styles.pageHeader}>
        <h2 style={styles.h2}>Registrations</h2>
      </div>
      <div style={{ fontSize: 12.5, color: "#5B6B68", marginBottom: 14 }}>
        Online bookings from the clinic website, waiting for review. Check the GCash reference
        against your own payment records before approving — approving creates a new patient
        record and adds their appointment to the schedule.
      </div>

      {registrations.length === 0 ? (
        <SectionCard title="Pending"><EmptyState text="No pending registrations right now." /></SectionCard>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {registrations.map((r) => {
            const age = calcAge(r.dob);
            const isPeds = age !== null && age < 18;
            const busy = busyId === r.id;
            return (
              <div key={r.id} style={styles.card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ ...styles.avatarDot, background: isPeds ? "#C97A2B" : "#0F5E56" }}>
                      {isPeds ? <Baby size={14} color="#fff" /> : <UserRound size={14} color="#fff" />}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: "#12312D" }}>{r.name}</div>
                      <div style={{ fontSize: 12, color: "#5B6B68" }}>
                        {age !== null ? `${age} yrs` : "Age unknown"} · {r.sex || "—"}
                        {r.guardian ? ` · Guardian: ${r.guardian}` : ""}
                      </div>
                    </div>
                  </div>
                  <span style={styles.pill}>Submitted {fmtDateTime(r.created_at)}</span>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px", fontSize: 12.5, color: "#2A3B38", marginBottom: 8 }}>
                  <span><b>Requested:</b> {fmtDate(r.appointment_date)} at {r.appointment_time}</span>
                  <span><b>Contact:</b> {r.contact || "—"}</span>
                  <span><b>Address:</b> {r.address || "—"}</span>
                  {r.allergies && <span><b>Allergies:</b> {r.allergies}</span>}
                </div>

                <div style={{ ...styles.mono, fontSize: 12.5, background: "#F7F8F7", borderRadius: 8, padding: "6px 10px", marginBottom: 10 }}>
                  GCash reference: {r.gcash_reference}
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button style={{ ...styles.primaryBtn, justifyContent: "center" }} onClick={() => approve(r)} disabled={busy}>
                    <Check size={15} /> {busy ? "Working…" : "Approve"}
                  </button>
                  <button
                    style={{ ...styles.linkBtn, padding: "9px 14px", color: "#B23B3B" }}
                    onClick={() => reject(r)}
                    disabled={busy}
                  >
                    Decline
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MedicationsPage({ commonMeds, persistCommonMeds, dosingRules, persistDosingRules, showToast, userRole, onExportData, onImportData }) {
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [indication, setIndication] = useState("");

  const list = commonMeds;
  const filtered = list.filter((m) => m.name.toLowerCase().includes(query.toLowerCase()));

  function resetForm() {
    setName(""); setDosage(""); setFrequency(""); setDuration(""); setNotes(""); setIndication("");
    setEditingIndex(null); setShowForm(false);
  }

  function startAdd() {
    resetForm();
    setShowForm(true);
  }

  function startEdit(idx) {
    const m = list[idx];
    setName(m.name); setDosage(m.dosage); setFrequency(m.frequency); setDuration(m.duration); setNotes(m.notes || ""); setIndication(m.indication || "");
    setEditingIndex(idx);
    setShowForm(true);
  }

  async function saveMed() {
    if (!name.trim()) return;
    const entry = { name: name.trim(), dosage: dosage.trim(), frequency: frequency.trim(), duration: duration.trim(), notes: notes.trim(), indication: indication.trim() };
    const nextList = editingIndex === null ? [...list, entry] : list.map((m, i) => (i === editingIndex ? entry : m));
    await persistCommonMeds(nextList);
    showToast(editingIndex === null ? "Medication added" : "Medication updated");
    resetForm();
  }

  async function removeMed(idx) {
    const nextList = list.filter((_, i) => i !== idx);
    await persistCommonMeds(nextList);
    showToast("Medication removed");
  }

  const canEdit = canEditClinical(userRole);
  const importInputRef = useRef(null);

  return (
    <div>
      <div style={styles.pageHeader}>
        <h2 style={styles.h2}>Medications</h2>
        {canEdit && (
          <button style={styles.primaryBtn} onClick={startAdd}><Plus size={15} /> Add medication</button>
        )}
      </div>
      <div style={{ fontSize: 12.5, color: "#5B6B68", marginBottom: 14 }}>
        One shared list for every prescription — adult and pediatric medications together. Pick whichever's
        right for the patient in front of you when writing a prescription.
        {!canEdit && " Only nurses and physicians can add or edit entries here."}
      </div>

      <div style={{ ...styles.card, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ fontSize: 12, color: "#5B6B68" }}>
          Move medications, Rx Templates, and dosing rules to or from another clinic branch —
          exports everything exactly as it is right now, including any edits made in the app.
        </div>
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          <button style={{ ...styles.linkBtn, padding: "8px 13px", border: "1px solid #DCE3E1", borderRadius: 8 }} onClick={onExportData}>
            Export data
          </button>
          {canEdit && (
            <>
              <button
                style={{ ...styles.linkBtn, padding: "8px 13px", border: "1px solid #DCE3E1", borderRadius: 8 }}
                onClick={() => importInputRef.current && importInputRef.current.click()}
              >
                Import data
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json"
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files && e.target.files[0];
                  if (file) onImportData(file);
                  e.target.value = "";
                }}
              />
            </>
          )}
        </div>
      </div>

      <div style={{ position: "relative", marginBottom: 14 }}>
        <Search size={15} style={{ position: "absolute", left: 12, top: 11, color: "#8A9793" }} />
        <input
          style={{ ...styles.input, paddingLeft: 34 }}
          placeholder="Search medications…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {showForm && canEdit && (
        <div style={styles.card}>
          <div style={{ fontSize: 11.5, color: "#5B6B68", marginBottom: 10 }}>
            This is what shows up as a suggestion when staff type a medication name into any patient's prescription.
          </div>
          <Field label="Medication name">
            <input style={styles.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Amoxicillin 500mg (Brand)" />
          </Field>
          <Field label="Indication (optional)">
            <input style={styles.input} value={indication} onChange={(e) => setIndication(e.target.value)} placeholder="e.g. Antibiotics, for cough, for fever" />
          </Field>
          <div style={{ display: "flex", gap: 10 }}>
            <Field label="Dosage" style={{ flex: 1 }}>
              <input style={styles.input} value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder="e.g. 1 tab" />
            </Field>
            <Field label="Frequency" style={{ flex: 1 }}>
              <input style={styles.input} value={frequency} onChange={(e) => setFrequency(e.target.value)} placeholder="e.g. AM & PM (2x/day)" />
            </Field>
          </div>
          <Field label="Duration">
            <input style={styles.input} value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g. 7 days" />
          </Field>
          <Field label="Notes (optional)">
            <input style={styles.input} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Antibiotic — after meals" />
          </Field>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <button style={{ ...styles.primaryBtn, justifyContent: "center" }} onClick={saveMed}>
              <Check size={15} /> {editingIndex === null ? "Add medication" : "Save changes"}
            </button>
            <button style={{ ...styles.linkBtn, padding: "9px 14px" }} onClick={resetForm}>Cancel</button>
          </div>
        </div>
      )}

      <SectionCard title={`Medication list (${filtered.length})`}>
        {filtered.length === 0 ? (
          <EmptyState text={list.length === 0 ? "No medications yet — add the first one above." : "No matches."} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {filtered.map((m) => {
              const idx = list.indexOf(m);
              return (
                <div key={m.name + idx} style={styles.patientRow}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: "#12312D" }}>
                      {m.name}{m.indication ? <span style={{ fontWeight: 400, color: "#0F5E56" }}> · {m.indication}</span> : ""}
                    </div>
                    <div style={{ fontSize: 12, color: "#5B6B68" }}>
                      {[m.dosage, m.frequency, m.duration, m.notes].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                  {canEdit && (
                    <>
                      <button style={styles.iconBtn} onClick={() => startEdit(idx)} aria-label="Edit"><Pencil size={14} /></button>
                      <button style={styles.iconBtn} onClick={() => removeMed(idx)} aria-label="Remove"><Trash2 size={14} /></button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      <DosingRulesSection dosingRules={dosingRules} persistDosingRules={persistDosingRules} showToast={showToast} userRole={userRole} />
    </div>
  );
}

function DosingRulesSection({ dosingRules, persistDosingRules, showToast, userRole }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [drugMatch, setDrugMatch] = useState("");
  const [mgPerKgPerDay, setMgPerKgPerDay] = useState("");
  const [everyHours, setEveryHours] = useState("");
  const canEdit = canEditClinical(userRole);

  function resetForm() {
    setDrugMatch(""); setMgPerKgPerDay(""); setEveryHours("");
    setEditingId(null); setShowForm(false);
  }

  function startAdd() {
    resetForm();
    setShowForm(true);
  }

  function startEdit(rule) {
    setDrugMatch(rule.drugMatch);
    setMgPerKgPerDay(rule.mgPerKgPerDay || "");
    setEveryHours(rule.everyHours || "");
    setEditingId(rule.id);
    setShowForm(true);
  }

  async function save() {
    if (!drugMatch.trim()) return;
    const entry = {
      id: editingId || uid("rule"),
      drugMatch: drugMatch.trim(),
      mgPerKgPerDay: mgPerKgPerDay ? parseFloat(mgPerKgPerDay) : null,
      everyHours: everyHours ? parseFloat(everyHours) : null,
    };
    const next = editingId ? dosingRules.map((r) => (r.id === editingId ? entry : r)) : [...dosingRules, entry];
    await persistDosingRules(next);
    showToast(editingId ? "Dosing rule updated" : "Dosing rule added");
    resetForm();
  }

  async function removeRule(id) {
    await persistDosingRules(dosingRules.filter((r) => r.id !== id));
    showToast("Dosing rule removed");
  }

  return (
    <div>
      <div style={{ ...styles.pageHeader, marginTop: 28 }}>
        <h2 style={{ ...styles.h2, fontSize: 18 }}>Weight-based dosing rules</h2>
        {canEdit && (
          <button style={styles.primaryBtn} onClick={startAdd}><Plus size={15} /> New dosing rule</button>
        )}
      </div>
      <div style={{ fontSize: 12.5, color: "#5B6B68", marginBottom: 14 }}>
        Applies only to liquid/syrup formulations whose name matches — e.g. "Cefixime" matches
        "Cefixime 100mg/5mL (Zelpis)" but not the adult tablet. Used to suggest an mL dose per
        patient in prescriptions, based on their recorded weight.
      </div>

      {showForm && canEdit && (
        <div style={styles.card}>
          <Field label="Medication name contains">
            <input style={styles.input} value={drugMatch} onChange={(e) => setDrugMatch(e.target.value)} placeholder="e.g. Cefixime" />
          </Field>
          <div style={{ display: "flex", gap: 10 }}>
            <Field label="mg per kg per day" style={{ flex: 1 }}>
              <input style={styles.input} type="number" value={mgPerKgPerDay} onChange={(e) => setMgPerKgPerDay(e.target.value)} placeholder="e.g. 40" />
            </Field>
            <Field label="Every how many hours" style={{ flex: 1 }}>
              <input style={styles.input} type="number" value={everyHours} onChange={(e) => setEveryHours(e.target.value)} placeholder="e.g. 8" />
            </Field>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <button style={{ ...styles.primaryBtn, justifyContent: "center" }} onClick={save}>
              <Check size={15} /> {editingId ? "Save changes" : "Add rule"}
            </button>
            <button style={{ ...styles.linkBtn, padding: "9px 14px" }} onClick={resetForm}>Cancel</button>
          </div>
        </div>
      )}

      <SectionCard title={`Rules (${dosingRules.length})`}>
        {dosingRules.length === 0 ? (
          <EmptyState text="No dosing rules yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {dosingRules.map((r) => {
              const isSet = r.mgPerKgPerDay && r.everyHours;
              return (
                <div key={r.id} style={styles.patientRow}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: "#12312D" }}>{r.drugMatch}</div>
                    <div style={{ fontSize: 12, color: isSet ? "#5B6B68" : "#B23B3B" }}>{dosingRuleLabel(r)}</div>
                  </div>
                  {canEdit && (
                    <>
                      <button style={styles.iconBtn} onClick={() => startEdit(r)} aria-label="Edit"><Pencil size={14} /></button>
                      <button style={styles.iconBtn} onClick={() => removeRule(r.id)} aria-label="Remove"><Trash2 size={14} /></button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

/* ---------------- Rx Templates (diagnosis bundles) ---------------- */
function RxTemplatesPage({ rxTemplates, persistRxTemplates, commonMeds, dosingRules, showToast, userRole }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [label, setLabel] = useState("");
  const [meds, setMeds] = useState([{ name: "", qty: "", am: "", nn: "", pm: "", remarks: "", indication: "" }]);
  const [openSuggestRow, setOpenSuggestRow] = useState(null);
  const canEdit = canEditClinical(userRole);

  const list = rxTemplates;
  const medList = commonMeds;

  function resetForm() {
    setLabel("");
    setMeds([{ name: "", qty: "", am: "", nn: "", pm: "", remarks: "", indication: "" }]);
    setEditingId(null);
    setShowForm(false);
  }

  function startAdd() {
    resetForm();
    setShowForm(true);
  }

  function startEdit(tpl) {
    setLabel(tpl.label);
    setMeds(tpl.meds.map((m) => ({ ...m })));
    setEditingId(tpl.id);
    setShowForm(true);
  }

  function updateMed(i, field, val) {
    setMeds((m) => m.map((row, idx) => (idx === i ? { ...row, [field]: val } : row)));
  }
  function addMedRow() {
    setMeds((m) => [...m, { name: "", qty: "", am: "", nn: "", pm: "", remarks: "", indication: "" }]);
  }
  function removeMedRow(i) {
    setMeds((m) => m.filter((_, idx) => idx !== i));
  }
  function pickSuggestion(i, med) {
    const slots = deriveDoseSlots(med.frequency, med.dosage);
    const remarks = buildRemarks(med.duration, med.notes);
    setMeds((m) => m.map((row, idx) => (idx === i ? { ...row, name: med.name, am: slots.am, nn: slots.nn, pm: slots.pm, remarks, indication: med.indication || row.indication } : row)));
    setOpenSuggestRow(null);
  }

  async function saveTemplate() {
    const validMeds = meds.filter((m) => m.name.trim());
    if (!label.trim() || validMeds.length === 0) return;
    const entry = { id: editingId || uid("tpl"), label: label.trim(), meds: validMeds };
    const nextList = editingId ? list.map((t) => (t.id === editingId ? entry : t)) : [...list, entry];
    await persistRxTemplates(nextList);
    showToast(editingId ? "Template updated" : "Template created");
    resetForm();
  }

  async function removeTemplate(id) {
    const nextList = list.filter((t) => t.id !== id);
    await persistRxTemplates(nextList);
    showToast("Template removed");
  }

  return (
    <div>
      <div style={styles.pageHeader}>
        <h2 style={styles.h2}>Rx Templates</h2>
        {canEdit && (
          <button style={styles.primaryBtn} onClick={startAdd}><Plus size={15} /> New template</button>
        )}
      </div>
      <div style={{ fontSize: 12.5, color: "#5B6B68", marginBottom: 14 }}>
        Save a diagnosis as a bundle of medications (like "PCAP A-B" or "URTI") so a whole prescription
        fills in with one click instead of adding each drug by hand. One shared list — pick whichever
        template fits the patient in front of you.
        {!canEdit && " Only nurses and physicians can add or edit templates."}
      </div>

      {showForm && canEdit && (
        <div style={styles.card}>
          <Field label="Diagnosis / template name">
            <input style={styles.input} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. PCAP A-B, URTI, Bronchitis" />
          </Field>

          <div style={{ display: "flex", gap: 8, fontSize: 11, color: "#8A9793", padding: "10px 0 4px", fontWeight: 600 }}>
            <div style={{ flex: 2 }}></div>
            <div style={{ width: 56, textAlign: "center" }}>No.</div>
            <div style={{ width: 50, textAlign: "center" }}>AM</div>
            <div style={{ width: 50, textAlign: "center" }}>NN</div>
            <div style={{ width: 50, textAlign: "center" }}>PM</div>
            <div style={{ flex: 1.4 }}></div>
          </div>
          {meds.map((row, i) => {
            const q = row.name.trim().toLowerCase();
            const suggestions = q.length >= 3 ? medList.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 6) : [];
            const doseRule = getWeightDosingRule(row.name, dosingRules);
            return (
              <div key={i} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                  <Field label="Medication" style={{ flex: 2, position: "relative" }}>
                    <input
                      style={styles.input}
                      value={row.name}
                      onChange={(e) => { updateMed(i, "name", e.target.value); setOpenSuggestRow(i); }}
                      onFocus={() => setOpenSuggestRow(i)}
                      onBlur={() => setTimeout(() => setOpenSuggestRow((r) => (r === i ? null : r)), 120)}
                      placeholder="Start typing…"
                      autoComplete="off"
                    />
                    {openSuggestRow === i && suggestions.length > 0 && (
                      <div style={styles.suggestBox}>
                        {suggestions.map((m) => (
                          <div key={m.name} style={styles.suggestItem} onMouseDown={() => pickSuggestion(i, m)}>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>
                              {m.name}{m.indication ? <span style={{ fontWeight: 400, color: "#0F5E56" }}> · {m.indication}</span> : ""}
                            </div>
                            <div style={{ fontSize: 11.5, color: "#5B6B68" }}>{m.dosage} · {m.frequency} · {m.duration}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Field>
                  <input style={{ ...styles.input, width: 56, textAlign: "center" }} value={row.qty} onChange={(e) => updateMed(i, "qty", e.target.value)} placeholder="No." />
                  <input style={{ ...styles.input, width: 50, textAlign: "center" }} value={row.am} onChange={(e) => updateMed(i, "am", e.target.value)} placeholder="0" />
                  <input style={{ ...styles.input, width: 50, textAlign: "center" }} value={row.nn} onChange={(e) => updateMed(i, "nn", e.target.value)} placeholder="0" />
                  <input style={{ ...styles.input, width: 50, textAlign: "center" }} value={row.pm} onChange={(e) => updateMed(i, "pm", e.target.value)} placeholder="0" />
                  <input style={{ ...styles.input, flex: 1.4 }} value={row.remarks} onChange={(e) => updateMed(i, "remarks", e.target.value)} placeholder="e.g. for 7 days after meals" />
                  {meds.length > 1 && (
                    <button style={styles.iconBtn} onClick={() => removeMedRow(i)} aria-label="Remove"><Trash2 size={14} /></button>
                  )}
                </div>
                <input
                  style={{ ...styles.input, marginTop: 6, fontSize: 12.5 }}
                  value={row.indication}
                  onChange={(e) => updateMed(i, "indication", e.target.value)}
                  placeholder="Indication (optional) — e.g. Antibiotics, for cough, for fever"
                />
                {doseRule && (
                  <div style={styles.doseHint}>
                    <b>Weight-based dosing available</b> ({dosingRuleLabel(doseRule)}) — a specific mL amount
                    will be suggested automatically when this template is used on a patient with a
                    recorded weight.
                  </div>
                )}
              </div>
            );
          })}
          <button style={styles.linkBtn} onClick={addMedRow}><Plus size={13} /> Add another medication</button>

          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button style={{ ...styles.primaryBtn, justifyContent: "center" }} onClick={saveTemplate}>
              <Check size={15} /> {editingId ? "Save changes" : "Save template"}
            </button>
            <button style={{ ...styles.linkBtn, padding: "9px 14px" }} onClick={resetForm}>Cancel</button>
          </div>
        </div>
      )}

      <SectionCard title={`Templates (${list.length})`}>
        {list.length === 0 ? (
          <EmptyState text="No templates yet — create one above." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {list.map((tpl) => (
              <div key={tpl.id} style={styles.patientRow}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: "#12312D" }}>{tpl.label}</div>
                  <div style={{ fontSize: 12, color: "#5B6B68" }}>{tpl.meds.length} medications</div>
                </div>
                {canEdit && (
                  <>
                    <button style={styles.iconBtn} onClick={() => startEdit(tpl)} aria-label="Edit"><Pencil size={14} /></button>
                    <button style={styles.iconBtn} onClick={() => removeTemplate(tpl.id)} aria-label="Remove"><Trash2 size={14} /></button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

/* ---------------- Staff directory (read-only list; logins are managed in Supabase) ---------------- */
function StaffDirectory({ staffList, showToast, clinicInfo, persistClinicInfo, scheduleNotice, persistScheduleNotice, onExportBackup }) {
  const [editingClinic, setEditingClinic] = useState(false);
  const [clinicName, setClinicName] = useState(clinicInfo.name);
  const [clinicAddress, setClinicAddress] = useState(clinicInfo.address);
  const [clinicPhone, setClinicPhone] = useState(clinicInfo.phone);

  const [editingNotice, setEditingNotice] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState(scheduleNotice.message);
  const [noticeActive, setNoticeActive] = useState(scheduleNotice.active);

  async function saveClinic() {
    await persistClinicInfo({ name: clinicName.trim(), address: clinicAddress.trim(), phone: clinicPhone.trim() });
    showToast("Clinic info updated");
    setEditingClinic(false);
  }

  async function saveNotice() {
    await persistScheduleNotice({ message: noticeMessage.trim(), active: noticeActive });
    showToast("Booking page notice updated");
    setEditingNotice(false);
  }

  return (
    <div>
      <div style={styles.pageHeader}>
        <h2 style={styles.h2}>Staff</h2>
      </div>

      <SectionCard
        title="Clinic info (shown on printed prescriptions)"
        action={
          !editingClinic && (
            <button style={styles.linkBtn} onClick={() => setEditingClinic(true)}>Edit</button>
          )
        }
      >
        {editingClinic ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Field label="Clinic name">
              <input style={styles.input} value={clinicName} onChange={(e) => setClinicName(e.target.value)} />
            </Field>
            <Field label="Address">
              <input style={styles.input} value={clinicAddress} onChange={(e) => setClinicAddress(e.target.value)} />
            </Field>
            <Field label="Phone">
              <input style={styles.input} value={clinicPhone} onChange={(e) => setClinicPhone(e.target.value)} />
            </Field>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...styles.primaryBtn, justifyContent: "center" }} onClick={saveClinic}><Check size={15} /> Save</button>
              <button
                style={{ ...styles.linkBtn, padding: "9px 14px" }}
                onClick={() => {
                  setClinicName(clinicInfo.name); setClinicAddress(clinicInfo.address); setClinicPhone(clinicInfo.phone);
                  setEditingClinic(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div style={{ fontSize: 13.5, color: "#2A3B38", lineHeight: 1.6 }}>
            <div style={{ fontWeight: 600 }}>{clinicInfo.name}</div>
            <div>{clinicInfo.address}</div>
            <div>{clinicInfo.phone}</div>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Booking page notice"
        action={
          !editingNotice && (
            <button style={styles.linkBtn} onClick={() => setEditingNotice(true)}>Edit</button>
          )
        }
      >
        {editingNotice ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 11.5, color: "#5B6B68" }}>
              Shows as a banner at the top of the online booking page — for things like a holiday
              closure or a temporary schedule change. Updates immediately, no redeploy needed.
            </div>
            <Field label="Notice text">
              <textarea
                style={{ ...styles.input, minHeight: 70, fontFamily: "inherit" }}
                value={noticeMessage}
                onChange={(e) => setNoticeMessage(e.target.value)}
                placeholder="e.g. Closed this Saturday, Aug 16 — back to normal hours Monday."
              />
            </Field>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#12312D" }}>
              <input type="checkbox" checked={noticeActive} onChange={(e) => setNoticeActive(e.target.checked)} />
              Show this notice on the booking page
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...styles.primaryBtn, justifyContent: "center" }} onClick={saveNotice}><Check size={15} /> Save</button>
              <button
                style={{ ...styles.linkBtn, padding: "9px 14px" }}
                onClick={() => {
                  setNoticeMessage(scheduleNotice.message); setNoticeActive(scheduleNotice.active);
                  setEditingNotice(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : scheduleNotice.active && scheduleNotice.message ? (
          <div style={{ fontSize: 13.5, color: "#12312D", lineHeight: 1.6 }}>
            <span style={{ ...styles.pill, background: "#EAF3F1", color: "#0F5E56", marginRight: 8 }}>Live on booking page</span>
            {scheduleNotice.message}
          </div>
        ) : (
          <EmptyState text="No notice showing on the booking page right now." />
        )}
      </SectionCard>

      <SectionCard title="Data backup">
        <div style={{ fontSize: 12.5, color: "#5B6B68", marginBottom: 12, lineHeight: 1.6 }}>
          Downloads everything in this clinic's records right now — every patient, chart note,
          treatment plan, prescription, certificate, exam, and lab request, plus your medications
          and settings — as one file. This is separate from anything Supabase does on its own, so
          save it somewhere outside this app entirely: your own computer, a personal Google Drive,
          wherever you'd actually be able to find it if something ever went wrong here. Doing this
          weekly is a reasonable habit at this clinic's size.
        </div>
        <button style={{ ...styles.primaryBtn, justifyContent: "center" }} onClick={onExportBackup}>
          <Download size={15} /> Download full backup
        </button>
      </SectionCard>

      <SectionCard title="Directory">
        <div style={{ fontSize: 12, color: "#8A9793", marginBottom: 10 }}>
          To add a new staff member, create their login in the Supabase dashboard (Authentication → Users →
          Add user). They'll set their name and role themselves the first time they sign in.
        </div>
        {staffList.length === 0 ? (
          <EmptyState text="No staff profiles yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {staffList.map((s) => (
              <div key={s.id} style={styles.patientRow}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: "#12312D" }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: "#5B6B68" }}>{s.role}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

/* ---------------- Shared bits ---------------- */
/* ---------------- Payments & Daily Log ---------------- */
// Replaces the handwritten daily logbook. One row per patient visit. Every item — consult, MC,
// UA, ECG, vaccine, medications and face masks — carries its own Cash / GCash tag. An
// "advance" payment is one taken ahead of a future visit: it counts in the totals of the day the
// money was actually received, and on the visit day it shows as prepaid but is NOT counted again.
const PAY_METHODS = [
  { key: "cash", label: "Cash" },
  { key: "gcash", label: "GCash" },
];
const MC_OPTIONS = [0, 50, 150, 300];
const UA_FEE = 50;
const MASK_PRICE = 5;
const PAYOUT_SLOTS = [
  { id: "p1", label: "Secretary 1" },
  { id: "p2", label: "Secretary 2" },
  { id: "p3", label: "Doctor (MD)" },
];
// The peso items on a payment row, in display order. `amt` reads the amount off a record.
const PAY_ITEMS = [
  { key: "consult", label: "Consult", amt: (p) => Number(p.consultAmt) || 0 },
  { key: "mc", label: "MC", amt: (p) => Number(p.mc) || 0 },
  { key: "ua", label: "UA", amt: (p) => Number(p.ua) || 0 },
  { key: "ecg", label: "ECG", amt: (p) => Number(p.ecgAmt) || 0 },
  { key: "vaccine", label: "Vaccine", amt: (p) => Number(p.vaccineAmt) || 0 },
  { key: "misc", label: "Misc.", amt: (p) => Number(p.miscAmt) || 0 },
  { key: "meds", label: "Medications", amt: (p) => Number(p.medsAmt) || 0 },
];

function todayLocalISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function peso(n) {
  const v = Number(n) || 0;
  return v.toLocaleString("en-PH", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
// Older rows (saved before each item had its own tag) used svcMethod for consult/MC/UA and
// medsMethod for medications; anything that isn't "cash" counted as GCash.
function itemMethod(p, key) {
  if (key === "meds") return p.medsMethod === "cash" || !p.medsMethod ? "cash" : "gcash";
  const own = p[`${key}Method`] || p.svcMethod || "cash";
  return own === "cash" ? "cash" : "gcash";
}
function maskMethod(p) {
  return (p.maskMethod || "cash") === "cash" ? "cash" : "gcash";
}
function methodLabel(key) {
  return key === "gcash" ? "GCash" : "Cash";
}
function rowTotal(p) {
  return PAY_ITEMS.reduce((t, it) => t + it.amt(p), 0);
}
function maskAmount(p) {
  return (Number(p.masks) || 0) * MASK_PRICE;
}
// A row "counts" on the day the money was received (p.date). A row taken in advance for a
// LATER visit is a prepaid row on that visit day: displayed, but never added to its totals.
function isPrepaidOn(p, date) {
  return !!p.advance && p.advanceFor === date && p.date !== date;
}
function fmtShort(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Totals for the rows PAID on one day, plus that day's closing entries. Same arithmetic as the
// logbook's total page, now broken down per item and per payment type.
function summarizeDay(rows, closing) {
  const byItem = {};
  for (const it of PAY_ITEMS) byItem[it.key] = { cash: 0, gcash: 0 };
  let masksCash = 0, masksGcash = 0, advanceReceived = 0;
  for (const p of rows) {
    for (const it of PAY_ITEMS) byItem[it.key][itemMethod(p, it.key)] += it.amt(p);
    if (maskMethod(p) === "cash") masksCash += maskAmount(p); else masksGcash += maskAmount(p);
    if (p.advance && p.advanceFor && p.advanceFor !== p.date) advanceReceived += rowTotal(p);
  }
  masksCash += Number(closing?.masksAmt) || 0; // extra masks typed at day-end are cash
  const payouts = PAYOUT_SLOTS.map((slot) => {
    const found = (closing?.payouts || []).find((x) => x.id === slot.id);
    return { id: slot.id, label: slot.label, name: found?.name || "", amount: Number(found?.amount) || 0 };
  });
  const cashOuts = (closing?.cashOuts || []).map((c) => ({ id: c.id, note: c.note || "", amount: Number(c.amount) || 0 }));
  const cashOutTotal = cashOuts.reduce((t, c) => t + c.amount, 0);
  const payoutTotal = payouts.reduce((s, x) => s + x.amount, 0) + cashOutTotal;
  let cashReceived = 0, gcashTotal = 0;
  for (const it of PAY_ITEMS) { cashReceived += byItem[it.key].cash; gcashTotal += byItem[it.key].gcash; }
  return {
    byItem, masksCash, masksGcash, masks: masksCash + masksGcash, payouts, cashOuts, cashOutTotal, payoutTotal,
    cashReceived, gcashTotal, totalCollected: cashReceived + gcashTotal, advanceReceived,
    turnOver: cashReceived - payoutTotal + masksCash,
  };
}

function csvCell(v) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/* ---------------- Rx Report (read-only) ----------------
   Searches prescriptions already loaded in memory (data.prescriptions). It never saves, never
   touches the audit log, and does nothing until "Search" is pressed. */
function RxReportPage({ data }) {
  const shiftDays = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const [from, setFrom] = useState(() => shiftDays(90));
  const [to, setTo] = useState(todayLocalISO);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null); // null until Search is pressed

  function runSearch() {
    const q = query.trim().toLowerCase();
    const names = new Map();
    const byName = new Map();
    const rows = [];
    let rxCount = 0;
    for (const rx of data.prescriptions || []) {
      const day = localDateOfISO(rx.date);
      if (day < from || day > to) continue;
      let hit = false;
      for (const m of rx.meds || []) {
        const nm = (m && m.name) || "";
        if (q && !nm.toLowerCase().includes(q)) continue;
        hit = true;
        rows.push({ day, patientId: rx.patientId, provider: rx.provider || "", med: nm, dosage: m.dosage || "", frequency: m.frequency || "", duration: m.duration || "" });
        let t = byName.get(nm);
        if (!t) { t = { name: nm, count: 0, patients: new Set(), last: "" }; byName.set(nm, t); }
        t.count += 1;
        t.patients.add(rx.patientId);
        if (day > t.last) t.last = day;
      }
      if (hit) rxCount += 1;
    }
    if (rows.length) for (const p of data.patients || []) names.set(p.id, p.name);
    rows.sort((a, b) => b.day.localeCompare(a.day));
    const totals = [...byName.values()].map((t) => ({ name: t.name, count: t.count, patients: t.patients.size, last: t.last })).sort((a, b) => b.count - a.count);
    setResult({ rows, totals, rxCount, names, q, from, to });
  }

  function exportCsv() {
    if (!result) return;
    const lines = [["Date", "Patient", "Doctor/Nurse", "Medicine", "Dosage", "Frequency", "Duration"].map(csvCell).join(",")];
    for (const r of result.rows) lines.push([r.day, result.names.get(r.patientId) || "Unknown patient", r.provider, r.med, r.dosage, r.frequency, r.duration].map(csvCell).join(","));
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rx-report-${result.from}-to-${result.to}${result.q ? "-" + result.q.replace(/[^a-z0-9]+/g, "-") : ""}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const th = { textAlign: "left", fontSize: 10.5, color: "#5B6B68", textTransform: "uppercase", letterSpacing: 0.3, padding: "7px 5px", borderBottom: "1.5px solid #DCE3E1", fontWeight: 700, whiteSpace: "nowrap" };
  const td = { padding: "8px 5px", borderBottom: "1px solid #EDF1F0", fontSize: 12.5, verticalAlign: "top" };
  const MAX_ROWS = 300;

  return (
    <div>
      <div style={styles.pageHeader}>
        <h2 style={styles.h2}>Rx Report</h2>
        {result && result.rows.length > 0 && (
          <button style={styles.primaryBtn} onClick={exportCsv}><Download size={15} /> Export CSV</button>
        )}
      </div>
      <div style={{ ...styles.card, padding: 14 }}>
        <div style={{ fontSize: 12, color: "#5B6B68", marginBottom: 10 }}>
          Search prescriptions already written in this clinic. Leave the medicine box empty to see the most prescribed medicines. This page only reads — it does not change any record.
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 10 }}>
          <button style={styles.pillToggle} onClick={() => { setFrom(shiftDays(30)); setTo(todayLocalISO()); }}>Last 30 days</button>
          <button style={styles.pillToggle} onClick={() => { setFrom(shiftDays(90)); setTo(todayLocalISO()); }}>Last 90 days</button>
          <button style={styles.pillToggle} onClick={() => { setFrom(todayLocalISO().slice(0, 4) + "-01-01"); setTo(todayLocalISO()); }}>This year</button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={{ ...styles.input, width: 160 }} />
          <span style={{ color: "#8A9793", fontSize: 12.5 }}>to</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={{ ...styles.input, width: 160 }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") runSearch(); }}
            placeholder="Medicine, e.g. clarithro"
            style={{ ...styles.input, flex: 1, minWidth: 200 }}
          />
          <button style={styles.primaryBtn} onClick={runSearch}><Search size={15} /> Search</button>
        </div>
      </div>

      {result && result.rows.length === 0 && (
        <div style={styles.card}><EmptyState text={`No prescriptions found${result.q ? ` for “${result.q}”` : ""} from ${result.from} to ${result.to}.`} /></div>
      )}

      {result && result.rows.length > 0 && (
        <>
          <div style={styles.card}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#12312D", marginBottom: 8 }}>
              {result.rows.length} medicine line{result.rows.length === 1 ? "" : "s"} in {result.rxCount} prescription{result.rxCount === 1 ? "" : "s"} · {result.from} to {result.to}
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr><th style={th}>Medicine</th><th style={{ ...th, textAlign: "right" }}>Times written</th><th style={{ ...th, textAlign: "right" }}>Patients</th><th style={th}>Last written</th></tr></thead>
              <tbody>
                {result.totals.slice(0, 60).map((t) => (
                  <tr key={t.name}>
                    <td style={td}>{t.name}</td>
                    <td style={{ ...td, textAlign: "right", fontFamily: "IBM Plex Mono, monospace" }}>{t.count}</td>
                    <td style={{ ...td, textAlign: "right", fontFamily: "IBM Plex Mono, monospace" }}>{t.patients}</td>
                    <td style={td}>{t.last}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {result.totals.length > 60 && <div style={{ fontSize: 11.5, color: "#8A9793", marginTop: 6 }}>Showing the top 60 of {result.totals.length} medicines. Export CSV for everything.</div>}
          </div>

          {result.q && (
            <div style={styles.card}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#12312D", marginBottom: 8 }}>Prescriptions (newest first)</div>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead><tr><th style={th}>Date</th><th style={th}>Patient</th><th style={th}>Medicine</th><th style={th}>Dosage</th><th style={th}>Written by</th></tr></thead>
                <tbody>
                  {result.rows.slice(0, MAX_ROWS).map((r, i) => (
                    <tr key={i}>
                      <td style={{ ...td, whiteSpace: "nowrap" }}>{r.day}</td>
                      <td style={td}>{result.names.get(r.patientId) || "Unknown patient"}</td>
                      <td style={td}>{r.med}</td>
                      <td style={td}>{[r.dosage, r.frequency, r.duration].filter(Boolean).join(" · ")}</td>
                      <td style={td}>{r.provider}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {result.rows.length > MAX_ROWS && <div style={{ fontSize: 11.5, color: "#8A9793", marginTop: 6 }}>Showing the newest {MAX_ROWS} of {result.rows.length}. Export CSV for everything.</div>}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function PaymentsPage({ data, persist, currentUser, showToast }) {
  const [date, setDate] = useState(todayLocalISO);
  const [editing, setEditing] = useState(null); // null | "new" | payment record
  const [newPatientId, setNewPatientId] = useState("");
  const [showClose, setShowClose] = useState(false);
  const [exportFrom, setExportFrom] = useState(() => todayLocalISO().slice(0, 8) + "01");
  const [exportTo, setExportTo] = useState(todayLocalISO);

  const payments = data.payments || [];
  const closings = data.dailyClosings || [];
  const byCreated = (a, b) => (a.createdAt || "").localeCompare(b.createdAt || "");
  const paidRows = payments.filter((p) => p.date === date).sort(byCreated);
  const prepaidRows = payments.filter((p) => isPrepaidOn(p, date)).sort(byCreated);
  const closing = closings.find((c) => c.date === date);
  const sum = summarizeDay(paidRows, closing);
  const prepaidTotal = prepaidRows.reduce((t, p) => t + rowTotal(p), 0);
  const patientName = (p) => (data.patients.find((x) => x.id === p.patientId)?.name) || p.patientName || "Unknown patient";

  // Patients scheduled for this date who have nothing logged (paid today OR prepaid) yet.
  const loggedIds = new Set([...paidRows, ...prepaidRows].map((r) => r.patientId));
  const scheduledNotLogged = (data.appointments || [])
    .filter((a) => a.date === date && !loggedIds.has(a.patientId))
    .sort((a, b) => a.time.localeCompare(b.time));

  async function savePayment(record) {
    const patient = data.patients.find((x) => x.id === record.patientId);
    const full = { ...record, patientName: patient ? patient.name : record.patientName || "" };
    let next;
    if (full.id) {
      next = { ...data, payments: payments.map((p) => (p.id === full.id ? { ...p, ...full, editedBy: currentUser.name, editedAt: new Date().toISOString() } : p)) };
    } else {
      next = { ...data, payments: [...payments, { ...full, id: uid("pay"), date, createdBy: currentUser.name, createdAt: new Date().toISOString() }] };
    }
    await persist(next);
    showToast("Payment saved");
    setEditing(null);
  }

  async function deletePayment(id) {
    if (!window.confirm("Remove this payment row?")) return;
    await persist({ ...data, payments: payments.filter((p) => p.id !== id) });
    showToast("Payment row removed");
  }

  async function saveClosing(entry) {
    const record = { id: `close-${date}`, date, masksAmt: entry.masksAmt, payouts: entry.payouts, cashOuts: entry.cashOuts, updatedBy: currentUser.name, updatedAt: new Date().toISOString() };
    const exists = closings.some((c) => c.id === record.id);
    await persist({ ...data, dailyClosings: exists ? closings.map((c) => (c.id === record.id ? record : c)) : [...closings, record] });
    showToast("Day-end entries saved");
    setShowClose(false);
  }

  function exportCsv() {
    const inRange = payments.filter((p) => p.date >= exportFrom && p.date <= exportTo).sort((a, b) => a.date.localeCompare(b.date) || byCreated(a, b));
    const head = ["Date paid", "Patient", "Advance for visit date", "Advance note"];
    for (const it of PAY_ITEMS) head.push(it.label, `${it.label} paid via`);
    head.push("MC note", "ECG note", "Vaccine note", "Misc. note", "Face masks (pcs)", "Face masks (₱)", "Masks paid via", "Row total (excl. masks)", "Entered by");
    const lines = [head.map(csvCell).join(",")];
    for (const p of inRange) {
      const cells = [p.date, patientName(p), p.advance ? p.advanceFor || "" : "", p.advance ? p.advanceNote || "" : ""];
      for (const it of PAY_ITEMS) cells.push(it.amt(p), it.amt(p) ? methodLabel(itemMethod(p, it.key)) : "");
      cells.push(p.mcNote || "", p.ecgNote || "", p.vaccineNote || "", p.miscNote || "", p.masks || 0, maskAmount(p), p.masks ? methodLabel(maskMethod(p)) : "", rowTotal(p), p.createdBy || "");
      lines.push(cells.map(csvCell).join(","));
    }
    lines.push("");
    lines.push(["Daily summary (money received that day)"].map(csvCell).join(","));
    lines.push(["Date", "Total collected", "Cash received", "GCash", "Payouts + cash outs", "Cash outs (detail)", "Face masks (cash)", "Face masks (GCash)", "Cash to turn over"].map(csvCell).join(","));
    const days = Array.from(new Set(inRange.map((p) => p.date))).sort();
    for (const d of days) {
      const s = summarizeDay(inRange.filter((p) => p.date === d), closings.find((c) => c.date === d));
      lines.push([d, s.totalCollected, s.cashReceived, s.gcashTotal, s.payoutTotal, s.cashOuts.map((c) => `${c.note || "cash out"}: ${c.amount}`).join("; "), s.masksCash, s.masksGcash, s.turnOver].map(csvCell).join(","));
    }
    const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payments-${exportFrom}-to-${exportTo}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const th = { textAlign: "left", fontSize: 10.5, color: "#5B6B68", textTransform: "uppercase", letterSpacing: 0.3, padding: "7px 5px", borderBottom: "1.5px solid #DCE3E1", fontWeight: 700, whiteSpace: "nowrap" };
  const td = { padding: "9px 5px", borderBottom: "1px solid #EDF1F0", fontSize: 12.5, verticalAlign: "top" };
  const num = { textAlign: "right", fontFamily: "IBM Plex Mono, monospace" };
  const tag = (m) => ({
    display: "inline-block", fontSize: 9, fontWeight: 700, padding: "1px 5px", borderRadius: 5, marginLeft: 4, verticalAlign: 1, textTransform: "uppercase",
    background: m === "cash" ? "#EAF3F1" : "#E3F1FB", color: m === "cash" ? "#0F5E56" : "#1A5FA8",
  });
  const advTag = { display: "inline-block", fontSize: 9.5, fontWeight: 700, padding: "1px 7px", borderRadius: 5, background: "#FBF1DF", color: "#6B4A1F", marginTop: 3 };
  const sumRow = { display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #EDF1F0", fontSize: 13 };

  const cellFor = (p, it, muted) => {
    const a = it.amt(p);
    return (
      <td key={it.key} style={{ ...td, ...num, color: muted ? "#9AA7A4" : undefined }}>
        {a ? peso(a) : "—"}
        {!!a && !muted && <span style={tag(itemMethod(p, it.key))}>{methodLabel(itemMethod(p, it.key))}</span>}
        {it.key === "misc" && !!p.miscNote && <div style={{ fontFamily: "Inter, sans-serif", fontSize: 10.5, color: "#8A9793", textAlign: "right" }}>{p.miscNote}</div>}
        {it.key === "mc" && !!p.mcNote && <div style={{ fontFamily: "Inter, sans-serif", fontSize: 10.5, color: "#8A9793", textAlign: "right" }}>{p.mcNote}</div>}
        {it.key === "ecg" && !!p.ecgNote && <div style={{ fontFamily: "Inter, sans-serif", fontSize: 10.5, color: "#8A9793", textAlign: "right" }}>{p.ecgNote}</div>}
        {it.key === "vaccine" && !!p.vaccineNote && <div style={{ fontFamily: "Inter, sans-serif", fontSize: 10.5, color: "#8A9793", textAlign: "right" }}>{p.vaccineNote}</div>}
      </td>
    );
  };
  const renderRow = (p, i, muted) => (
    <tr key={p.id} style={muted ? { background: "#FBFCFB" } : undefined}>
      <td style={td}>{i + 1}</td>
      <td style={{ ...td, fontWeight: 600, color: muted ? "#7C8A87" : undefined }}>
        {patientName(p)}
        {muted ? (
          <div><span style={{ ...advTag, background: "#EDE9F7", color: "#5B3FA0" }}>Prepaid · paid {fmtShort(p.date)}</span></div>
        ) : p.advance && p.advanceFor && p.advanceFor !== p.date ? (
          <div><span style={advTag}>Advance → {fmtShort(p.advanceFor)}</span></div>
        ) : null}
        {p.advance && !!p.advanceNote && <div style={{ fontSize: 10.5, fontWeight: 400, color: "#8A9793" }}>{p.advanceNote}</div>}
      </td>
      {PAY_ITEMS.map((it) => cellFor(p, it, muted))}
      <td style={{ ...td, ...num, color: muted ? "#9AA7A4" : undefined }}>
        {p.masks ? `${p.masks} pc${p.masks > 1 ? "s" : ""} · ${peso(maskAmount(p))}` : "—"}
        {!!p.masks && !muted && <span style={tag(maskMethod(p))}>{methodLabel(maskMethod(p))}</span>}
      </td>
      <td style={{ ...td, ...num, fontWeight: 700, color: muted ? "#9AA7A4" : undefined }}>{muted ? "not counted" : peso(rowTotal(p))}</td>
      <td style={{ ...td, whiteSpace: "nowrap", textAlign: "right" }}>
        <button style={styles.iconBtn} onClick={() => setEditing(p)} aria-label="Edit"><Pencil size={14} /></button>
        <button style={styles.iconBtn} onClick={() => deletePayment(p.id)} aria-label="Delete"><Trash2 size={14} /></button>
      </td>
    </tr>
  );

  return (
    <div>
      <div style={styles.pageHeader}>
        <h2 style={styles.h2}>Payments &amp; Daily Log</h2>
        <button style={styles.primaryBtn} onClick={() => { setNewPatientId(""); setEditing("new"); }}>
          <Plus size={15} /> Add patient payment
        </button>
      </div>

      <div style={{ marginBottom: 14 }}>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ ...styles.input, width: 200 }} />
      </div>

      {scheduledNotLogged.length > 0 && (
        <div style={{ ...styles.card, padding: 14 }}>
          <div style={{ fontSize: 12, color: "#5B6B68", fontWeight: 600, marginBottom: 8 }}>
            Scheduled today, not yet logged — tap to add payment
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {scheduledNotLogged.map((a) => {
              const p = data.patients.find((x) => x.id === a.patientId);
              return (
                <button key={a.id} style={styles.pillToggle} onClick={() => { setNewPatientId(a.patientId); setEditing("new"); }}>
                  {a.time} · {p ? p.name : "Unknown patient"}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <SectionCard title={`Patients — ${fmtDate(date)}`}>
        {paidRows.length === 0 && prepaidRows.length === 0 ? (
          <EmptyState text="No payments logged for this date yet." />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 940 }}>
              <thead>
                <tr>
                  <th style={th}>#</th>
                  <th style={th}>Patient</th>
                  {PAY_ITEMS.map((it) => <th key={it.key} style={{ ...th, textAlign: "right" }}>{it.key === "meds" ? "Meds" : it.label}</th>)}
                  <th style={{ ...th, textAlign: "right" }}>Masks</th>
                  <th style={{ ...th, textAlign: "right" }}>Row total</th>
                  <th style={th}></th>
                </tr>
              </thead>
              <tbody>
                {paidRows.map((p, i) => renderRow(p, i, false))}
                {prepaidRows.map((p, i) => renderRow(p, paidRows.length + i, true))}
              </tbody>
            </table>
          </div>
        )}
        {prepaidRows.length > 0 && (
          <div style={{ marginTop: 10, fontSize: 12, background: "#EDE9F7", color: "#5B3FA0", borderRadius: 8, padding: "7px 10px" }}>
            Prepaid for today's visits (received earlier, not counted in today's totals): <b>₱ {peso(prepaidTotal)}</b>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title={`End-of-day summary — ${fmtDate(date)}`}
        action={<button style={styles.primaryBtn} onClick={() => setShowClose(true)}><Pencil size={14} /> Payouts, cash out &amp; masks</button>}
      >
        <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
          <div style={{ flex: 1.2, minWidth: 300 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 80px 84px", fontSize: 10.5, color: "#5B6B68", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.3, paddingBottom: 4, borderBottom: "1.5px solid #DCE3E1" }}>
              <span>Money received today</span><span style={{ textAlign: "right" }}>Cash</span><span style={{ textAlign: "right" }}>GCash</span><span style={{ textAlign: "right" }}>Total</span>
            </div>
            {PAY_ITEMS.map((it) => {
              const v = sum.byItem[it.key];
              return (
                <div key={it.key} style={{ display: "grid", gridTemplateColumns: "1fr 80px 80px 84px", padding: "6px 0", borderBottom: "1px solid #EDF1F0", fontSize: 13 }}>
                  <span>{it.label}</span>
                  <b style={{ ...styles.mono, textAlign: "right", fontWeight: 400 }}>{peso(v.cash)}</b>
                  <b style={{ ...styles.mono, textAlign: "right", fontWeight: 400 }}>{peso(v.gcash)}</b>
                  <b style={{ ...styles.mono, textAlign: "right" }}>{peso(v.cash + v.gcash)}</b>
                </div>
              );
            })}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 80px 84px", padding: "7px 0", borderBottom: "2px solid #12312D", fontSize: 13.5, fontWeight: 700 }}>
              <span>Total collected</span>
              <b style={{ ...styles.mono, textAlign: "right" }}>{peso(sum.cashReceived)}</b>
              <b style={{ ...styles.mono, textAlign: "right" }}>{peso(sum.gcashTotal)}</b>
              <b style={{ ...styles.mono, textAlign: "right" }}>{peso(sum.totalCollected)}</b>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 80px 84px", padding: "6px 0", fontSize: 13, color: "#5B3FA0" }}>
              <span>Face masks (₱5, not in total)</span>
              <b style={{ ...styles.mono, textAlign: "right", fontWeight: 400 }}>{peso(sum.masksCash)}</b>
              <b style={{ ...styles.mono, textAlign: "right", fontWeight: 400 }}>{peso(sum.masksGcash)}</b>
              <b style={{ ...styles.mono, textAlign: "right" }}>{peso(sum.masks)}</b>
            </div>
            {sum.advanceReceived > 0 && (
              <div style={{ fontSize: 11.5, background: "#FBF1DF", color: "#6B4A1F", borderRadius: 8, padding: "6px 10px", marginTop: 6 }}>
                Includes ₱ {peso(sum.advanceReceived)} received today as advance for future visits.
              </div>
            )}
          </div>
          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ ...styles.label, margin: "2px 0" }}>Cash on hand</div>
            <div style={sumRow}><span>Cash received</span><b style={styles.mono}>{peso(sum.cashReceived)}</b></div>
            {sum.payouts.map((x) => (
              <div key={x.id} style={sumRow}>
                <span>− {x.label}{x.name ? ` — ${x.name}` : ""}</span>
                <b style={{ ...styles.mono, color: "#B23B3B" }}>{peso(x.amount)}</b>
              </div>
            ))}
            {sum.cashOuts.map((c) => (
              <div key={c.id} style={sumRow}>
                <span>− Cash out{c.note ? ` — ${c.note}` : ""}</span>
                <b style={{ ...styles.mono, color: "#B23B3B" }}>{peso(c.amount)}</b>
              </div>
            ))}
            <div style={sumRow}><span>+ Face masks (cash)</span><b style={styles.mono}>{peso(sum.masksCash)}</b></div>
            <div style={{ display: "flex", justifyContent: "space-between", background: "#0F2925", color: "#fff", borderRadius: 10, padding: "12px 14px", marginTop: 10, fontSize: 15, fontWeight: 700 }}>
              <span>Cash to turn over</span><span style={{ fontFamily: "IBM Plex Mono, monospace" }}>₱ {peso(sum.turnOver)}</span>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Export for accounting">
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
          <Field label="From"><input type="date" style={{ ...styles.input, width: 170 }} value={exportFrom} onChange={(e) => setExportFrom(e.target.value)} /></Field>
          <Field label="To"><input type="date" style={{ ...styles.input, width: 170 }} value={exportTo} onChange={(e) => setExportTo(e.target.value)} /></Field>
          <button style={styles.primaryBtn} onClick={exportCsv}><Download size={14} /> Download (opens in Excel)</button>
        </div>
      </SectionCard>

      {editing && (
        <Modal onClose={() => setEditing(null)} title={editing === "new" ? "Add patient payment" : "Edit payment"}>
          <PaymentForm
            patients={data.patients}
            initial={editing === "new" ? { patientId: newPatientId } : editing}
            onSubmit={savePayment}
          />
        </Modal>
      )}
      {showClose && (
        <Modal onClose={() => setShowClose(false)} title={`Payouts, cash out & face masks — ${fmtDate(date)}`}>
          <ClosingForm initial={closing} onSubmit={saveClosing} />
        </Modal>
      )}
    </div>
  );
}

function MethodToggle({ value, onChange }) {
  return (
    <span style={{ display: "inline-flex", gap: 4 }}>
      {PAY_METHODS.map((m) => (
        <button key={m.key} type="button" onClick={() => onChange(m.key)} style={{ ...styles.pillToggle, padding: "5px 11px", ...(value === m.key ? styles.pillToggleActive : {}) }}>
          {m.label}
        </button>
      ))}
    </span>
  );
}

function PaymentForm({ patients, initial, onSubmit }) {
  const num = (v) => (v === undefined || v === null ? "" : v);
  const [patientId, setPatientId] = useState(initial.patientId || "");
  const [consultAmt, setConsultAmt] = useState(num(initial.consultAmt));
  const [mc, setMc] = useState(Number(initial.mc) || 0);
  const [ua, setUa] = useState(!!Number(initial.ua));
  const [ecgAmt, setEcgAmt] = useState(num(initial.ecgAmt));
  const [vaccineAmt, setVaccineAmt] = useState(num(initial.vaccineAmt));
  const [miscAmt, setMiscAmt] = useState(num(initial.miscAmt));
  const [miscNote, setMiscNote] = useState(initial.miscNote || "");
  const [medsAmt, setMedsAmt] = useState(num(initial.medsAmt));
  const [masks, setMasks] = useState(num(initial.masks));
  const [mcNote, setMcNote] = useState(initial.mcNote || "");
  const [ecgNote, setEcgNote] = useState(initial.ecgNote || "");
  const [vaccineNote, setVaccineNote] = useState(initial.vaccineNote || "");
  const [methods, setMethods] = useState(() => ({
    consult: itemMethod(initial, "consult"), mc: itemMethod(initial, "mc"), ua: itemMethod(initial, "ua"),
    ecg: itemMethod(initial, "ecg"), vaccine: itemMethod(initial, "vaccine"), misc: itemMethod(initial, "misc"), meds: itemMethod(initial, "meds"),
    masks: maskMethod(initial),
  }));
  const [advance, setAdvance] = useState(!!initial.advance);
  const [advanceFor, setAdvanceFor] = useState(initial.advanceFor || "");
  const [advanceNote, setAdvanceNote] = useState(initial.advanceNote || "");
  const setM = (k, v) => setMethods((cur) => ({ ...cur, [k]: v }));

  const n = (v) => Math.max(0, Number(v) || 0);
  const total = n(consultAmt) + mc + (ua ? UA_FEE : 0) + n(ecgAmt) + n(vaccineAmt) + n(miscAmt) + n(medsAmt);
  const masksNum = Math.max(0, Math.floor(Number(masks) || 0));
  const advanceOk = !advance || !!advanceFor;
  const canSave = !!patientId && (total > 0 || masksNum > 0) && advanceOk;

  const lineStyle = { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" };
  const nameStyle = { width: 92, fontSize: 13, fontWeight: 600, color: "#12312D" };
  const amtInput = (value, set, ph) => (
    <input type="number" min="0" inputMode="decimal" style={{ ...styles.input, width: 96 }} value={value} onChange={(e) => set(e.target.value)} placeholder={ph || "₱"} />
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
      <Field label="Patient">
        <PatientPicker patients={patients} value={patientId} onChange={setPatientId} />
      </Field>

      <div style={{ ...styles.label, marginTop: 2 }}>Items &amp; how each was paid</div>

      <div style={lineStyle}><span style={nameStyle}>Consult</span>{amtInput(consultAmt, setConsultAmt)}<MethodToggle value={methods.consult} onChange={(v) => setM("consult", v)} /></div>

      <div style={lineStyle}>
        <span style={nameStyle}>MC</span>
        <span style={{ display: "inline-flex", gap: 4 }}>
          {MC_OPTIONS.map((v) => (
            <button key={v} type="button" onClick={() => setMc(v)} style={{ ...styles.pillToggle, padding: "5px 11px", ...(mc === v ? styles.pillToggleActive : {}) }}>
              {v === 0 ? "None" : `₱${v}`}
            </button>
          ))}
        </span>
        {mc > 0 && <MethodToggle value={methods.mc} onChange={(v) => setM("mc", v)} />}
      </div>
      {mc > 0 && <input style={{ ...styles.input, marginTop: -4 }} value={mcNote} onChange={(e) => setMcNote(e.target.value)} placeholder="MC note — e.g. for work, fit to work, school" />}

      <div style={lineStyle}>
        <span style={nameStyle}>UA</span>
        <button type="button" onClick={() => setUa(!ua)} style={{ ...styles.pillToggle, padding: "5px 11px", ...(ua ? styles.pillToggleActive : {}) }}>₱{UA_FEE}</button>
        {ua && <MethodToggle value={methods.ua} onChange={(v) => setM("ua", v)} />}
      </div>

      <div style={lineStyle}><span style={nameStyle}>ECG</span>{amtInput(ecgAmt, setEcgAmt)}<MethodToggle value={methods.ecg} onChange={(v) => setM("ecg", v)} /></div>
      {n(ecgAmt) > 0 && <input style={{ ...styles.input, marginTop: -4 }} value={ecgNote} onChange={(e) => setEcgNote(e.target.value)} placeholder="ECG note (optional)" />}

      <div style={lineStyle}><span style={nameStyle}>Vaccine</span>{amtInput(vaccineAmt, setVaccineAmt)}<MethodToggle value={methods.vaccine} onChange={(v) => setM("vaccine", v)} /></div>
      <input style={{ ...styles.input, marginTop: -4 }} value={vaccineNote} onChange={(e) => setVaccineNote(e.target.value)} placeholder="Vaccine note — e.g. Flu vaccine, Hep B dose 2" />

      <div style={lineStyle}><span style={nameStyle}>Misc.</span>{amtInput(miscAmt, setMiscAmt)}<MethodToggle value={methods.misc} onChange={(v) => setM("misc", v)} /></div>
      <input style={{ ...styles.input, marginTop: -4 }} value={miscNote} onChange={(e) => setMiscNote(e.target.value)} placeholder="Misc. note — what was it for? (e.g. dressing, injection, nebulization)" />

      <div style={lineStyle}><span style={nameStyle}>Medications</span>{amtInput(medsAmt, setMedsAmt)}<MethodToggle value={methods.meds} onChange={(v) => setM("meds", v)} /></div>

      <div style={lineStyle}>
        <span style={nameStyle}>Face masks</span>
        <input type="number" min="0" step="1" inputMode="numeric" style={{ ...styles.input, width: 96 }} value={masks} onChange={(e) => setMasks(e.target.value)} placeholder="pcs" />
        <MethodToggle value={methods.masks} onChange={(v) => setM("masks", v)} />
        {masksNum > 0 && <span style={{ fontSize: 11.5, color: "#8A9793" }}>₱{peso(masksNum * MASK_PRICE)} · not in row total</span>}
      </div>

      <div style={{ background: "#FBF1DF", border: "1px solid #EAD6A8", borderRadius: 10, padding: "10px 12px" }}>
        <button type="button" onClick={() => setAdvance(!advance)} style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: 13, fontWeight: 700, color: "#6B4A1F" }}>
          <span style={{ width: 16, height: 16, borderRadius: 4, background: advance ? "#8A5A12" : "#fff", border: "1.5px solid #8A5A12", color: "#fff", fontSize: 11, lineHeight: "13px", textAlign: "center" }}>{advance ? "✓" : ""}</span>
          Advance payment — for a future visit
        </button>
        {advance && (
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <Field label="Visit date" style={{ flex: 1 }}>
              <input type="date" style={styles.input} value={advanceFor} onChange={(e) => setAdvanceFor(e.target.value)} />
            </Field>
            <Field label="Note" style={{ flex: 1.4 }}>
              <input style={styles.input} value={advanceNote} onChange={(e) => setAdvanceNote(e.target.value)} placeholder="e.g. booked by phone" />
            </Field>
          </div>
        )}
        {advance && <div style={{ fontSize: 11.5, color: "#6B4A1F", marginTop: 6 }}>Counted today (money received today). On the visit date it shows as prepaid and is not counted again.</div>}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", background: "#EAF3F1", borderRadius: 9, padding: "10px 12px", fontSize: 14, fontWeight: 700, color: "#12312D" }}>
        <span>Row total</span><span style={{ fontFamily: "IBM Plex Mono, monospace" }}>₱ {peso(total)}</span>
      </div>

      <button
        style={{ ...styles.primaryBtn, justifyContent: "center", opacity: canSave ? 1 : 0.5 }}
        disabled={!canSave}
        onClick={() => onSubmit({
          ...(initial.id ? { id: initial.id } : {}),
          patientId,
          consultAmt: n(consultAmt), consultMethod: methods.consult,
          mc, mcMethod: methods.mc, mcNote: mc > 0 ? mcNote.trim() : "",
          ua: ua ? UA_FEE : 0, uaMethod: methods.ua,
          ecgAmt: n(ecgAmt), ecgMethod: methods.ecg, ecgNote: ecgNote.trim(),
          vaccineAmt: n(vaccineAmt), vaccineMethod: methods.vaccine, vaccineNote: vaccineNote.trim(),
          miscAmt: n(miscAmt), miscMethod: methods.misc, miscNote: miscNote.trim(),
          medsAmt: n(medsAmt), medsMethod: methods.meds,
          masks: masksNum, maskMethod: methods.masks,
          advance, advanceFor: advance ? advanceFor : "", advanceNote: advance ? advanceNote.trim() : "",
          svcMethod: undefined,
        })}
      >
        <Check size={15} /> Save
      </button>
      {!canSave && <div style={{ fontSize: 12, color: "#8A9793" }}>
        {!patientId ? "Pick a patient." : !advanceOk ? "Pick the visit date for this advance payment." : "Enter at least one amount or face mask."}
      </div>}
    </div>
  );
}

function ClosingForm({ initial, onSubmit }) {
  const [masksAmt, setMasksAmt] = useState(initial?.masksAmt ?? "");
  const [payouts, setPayouts] = useState(() =>
    PAYOUT_SLOTS.map((slot) => {
      const found = (initial?.payouts || []).find((x) => x.id === slot.id);
      return { id: slot.id, label: slot.label, name: found?.name || "", amount: found?.amount ?? "" };
    })
  );
  const [cashOuts, setCashOuts] = useState(() => (initial?.cashOuts || []).map((c) => ({ id: c.id, note: c.note || "", amount: c.amount ?? "" })));
  const setP = (id, key, value) => setPayouts((cur) => cur.map((x) => (x.id === id ? { ...x, [key]: value } : x)));
  const setCO = (id, key, value) => setCashOuts((cur) => cur.map((c) => (c.id === id ? { ...c, [key]: value } : c)));
  const masksNum = Number(masksAmt) || 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ fontSize: 12.5, color: "#5B6B68" }}>Entered fresh each day. Payouts come out of the cash received. Face masks logged on patient rows are added automatically.</div>
      {payouts.map((x) => (
        <div key={x.id} style={{ display: "flex", gap: 8 }}>
          <Field label={x.label} style={{ flex: 1.4 }}>
            <input style={styles.input} value={x.name} onChange={(e) => setP(x.id, "name", e.target.value)} placeholder="Name" />
          </Field>
          <Field label="Amount (₱)" style={{ flex: 1 }}>
            <input type="number" min="0" inputMode="decimal" style={styles.input} value={x.amount} onChange={(e) => setP(x.id, "amount", e.target.value)} />
          </Field>
        </div>
      ))}
      <div style={{ borderTop: "1px solid #EDF1F0", paddingTop: 10 }}>
        <div style={styles.label}>Cash out</div>
        <div style={{ fontSize: 11.5, color: "#8A9793", margin: "2px 0 8px" }}>Money taken out of the drawer for anything else — add as many lines as needed.</div>
        {cashOuts.map((c) => (
          <div key={c.id} style={{ display: "flex", gap: 8, alignItems: "flex-end", marginBottom: 8 }}>
            <Field label="Note" style={{ flex: 1.6 }}>
              <input style={styles.input} value={c.note} onChange={(e) => setCO(c.id, "note", e.target.value)} placeholder="e.g. bought alcohol, water refill" />
            </Field>
            <Field label="Amount (₱)" style={{ flex: 1 }}>
              <input type="number" min="0" inputMode="decimal" style={styles.input} value={c.amount} onChange={(e) => setCO(c.id, "amount", e.target.value)} />
            </Field>
            <button type="button" style={{ ...styles.iconBtn, paddingBottom: 9 }} onClick={() => setCashOuts((cur) => cur.filter((x) => x.id !== c.id))} aria-label="Remove cash out"><Trash2 size={15} /></button>
          </div>
        ))}
        <button type="button" style={styles.linkBtn} onClick={() => setCashOuts((cur) => [...cur, { id: uid("co"), note: "", amount: "" }])}>
          <Plus size={13} /> Add cash out
        </button>
      </div>
      <Field label="Extra face-mask sales not logged on a patient (₱, cash)">
        <input type="number" min="0" inputMode="decimal" style={styles.input} value={masksAmt} onChange={(e) => setMasksAmt(e.target.value)} placeholder="e.g. 210" />
        {masksNum > 0 && <div style={{ fontSize: 11.5, color: "#8A9793" }}>≈ {Math.round(masksNum / 5)} masks</div>}
      </Field>
      <button
        style={{ ...styles.primaryBtn, justifyContent: "center" }}
        onClick={() => onSubmit({
          masksAmt: masksNum,
          payouts: payouts.map((x) => ({ id: x.id, label: x.label, name: x.name.trim(), amount: Number(x.amount) || 0 })),
          cashOuts: cashOuts.filter((c) => c.note.trim() || Number(c.amount)).map((c) => ({ id: c.id, note: c.note.trim(), amount: Number(c.amount) || 0 })),
        })}
      >
        <Check size={15} /> Save
      </button>
    </div>
  );
}

function Field({ label, children, style }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, ...style }}>
      <label style={styles.label}>{label}</label>
      {children}
    </div>
  );
}

// A textarea with ICD-10 diagnosis suggestions. Matches against whatever's typed on the
// current line only (not the whole field), so multiple diagnoses can be listed one per line
// and each gets its own suggestions. Picking one replaces just that line's typed-so-far text —
// any list numbering the person already typed (e.g. "1. ") is preserved.
function AssessmentAutocomplete({ value, onChange, icdCodes, placeholder, minHeight }) {
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const textareaRef = useRef(null);

  function currentLineInfo(text, cursorPos) {
    const before = text.slice(0, cursorPos);
    const lineStart = before.lastIndexOf("\n") + 1;
    const linePrefixTyped = before.slice(lineStart);
    const markerMatch = linePrefixTyped.match(/^[\s\d.\-)]*/);
    const marker = markerMatch ? markerMatch[0] : "";
    const searchTerm = linePrefixTyped.slice(marker.length).trim();
    return { lineStart, marker, searchTerm };
  }

  function handleChange(e) {
    const newValue = e.target.value;
    onChange(newValue);
    const cursorPos = e.target.selectionStart;
    const { searchTerm } = currentLineInfo(newValue, cursorPos);
    if (searchTerm.length >= 2 && icdCodes && icdCodes.length > 0) {
      const q = searchTerm.toLowerCase();
      const matches = icdCodes.filter((c) => c.description.toLowerCase().includes(q)).slice(0, 8);
      setSuggestions(matches);
      setShowSuggestions(matches.length > 0);
    } else {
      setShowSuggestions(false);
    }
  }

  function pickSuggestion(item) {
    const cursorPos = textareaRef.current ? textareaRef.current.selectionStart : value.length;
    const { lineStart, marker } = currentLineInfo(value, cursorPos);
    const before = value.slice(0, lineStart);
    const after = value.slice(cursorPos);
    const inserted = `${marker}${item.description} (${item.code})`;
    const newValue = before + inserted + after;
    onChange(newValue);
    setShowSuggestions(false);
    const newCursorPos = (before + inserted).length;
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  }

  return (
    <div style={{ position: "relative" }}>
      <textarea
        ref={textareaRef}
        style={{ ...styles.input, minHeight: minHeight || 60, fontFamily: "inherit" }}
        value={value}
        onChange={handleChange}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
        placeholder={placeholder}
      />
      {showSuggestions && (
        <div style={styles.suggestBox}>
          {suggestions.map((s) => (
            <div key={s.code} style={styles.suggestItem} onMouseDown={() => pickSuggestion(s)}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{s.description}</div>
              <div style={{ fontSize: 11, color: "#5B6B68", fontFamily: "IBM Plex Mono, monospace", marginTop: 1 }}>{s.code}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#12312D" }}>{title}</div>
          <button style={styles.iconBtn} onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// PIN entry for electronically signing a prescription, certificate, or lab request. Shared by
// all three, distinguished only by docLabel for the on-screen wording.
function SignDocumentModal({ docLabel, hasPinSet, onConfirm, onClose }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleConfirm() {
    if (pin.length !== 4) { setError("Enter your 4-digit PIN."); return; }
    setBusy(true);
    setError("");
    const result = await onConfirm(pin);
    setBusy(false);
    if (result && result.ok) {
      onClose();
    } else {
      setError(result && result.reason === "wrong-pin" ? "That PIN doesn't match — try again." : "Couldn't sign — please try again.");
      setPin("");
    }
  }

  if (!hasPinSet) {
    return (
      <Modal title={`Sign ${docLabel}`} onClose={onClose}>
        <div style={{ fontSize: 13.5, color: "#5B6B68", lineHeight: 1.6 }}>
          You haven't set up a signing PIN yet. Close this, go to <b>Set signing PIN</b> near the
          bottom of the sidebar, set one up, then come back to sign this {docLabel}.
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={`Sign ${docLabel}`} onClose={onClose}>
      <div style={{ fontSize: 13.5, color: "#5B6B68", marginBottom: 12 }}>
        Enter your 4-digit signing PIN to confirm this {docLabel} as final. This locks in a
        timestamped record of your signature.
      </div>
      <input
        type="password"
        inputMode="numeric"
        maxLength={4}
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
        onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
        style={{ ...styles.input, fontSize: 22, letterSpacing: 10, textAlign: "center" }}
        placeholder="••••"
        autoFocus
      />
      {error && <div style={{ color: "#B23B3B", fontSize: 12.5, marginTop: 8 }}>{error}</div>}
      <button
        style={{ ...styles.primaryBtn, justifyContent: "center", marginTop: 14, width: "100%" }}
        onClick={handleConfirm}
        disabled={busy || pin.length !== 4}
      >
        <Check size={15} /> {busy ? "Signing…" : "Confirm signature"}
      </button>
    </Modal>
  );
}

// Small inline indicator shown once a document has been electronically signed.
function SignedBadge({ signedBy, signedAt }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11.5, color: "#0F5E56", fontWeight: 600 }}>
      <Check size={13} /> Signed by {signedBy} · {fmtDateTime(signedAt)}
    </div>
  );
}

/* ---------------- Styles ---------------- */
const styles = {
  app: { display: "flex", minHeight: "100vh", background: "#F7F8F7", fontFamily: "Inter, system-ui, sans-serif" },
  sidebar: { width: 210, background: "#0F2925", display: "flex", flexDirection: "column", minHeight: "100vh" },
  main: { flex: 1, display: "flex", flexDirection: "column", minWidth: 0 },
  topBar: { display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "18px 28px 10px" },
  content: { padding: "0 28px 40px", flex: 1 },
  centerScreen: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F7F8F7", fontFamily: "Inter, system-ui, sans-serif" },
  loadingPulse: { color: "#5B6B68", fontSize: 14 },
  signInCard: { background: "#fff", borderRadius: 14, padding: 28, width: 360, boxShadow: "0 8px 30px rgba(15,45,40,0.08)", border: "1px solid #E4EAE8" },
  label: { fontSize: 11.5, color: "#5B6B68", fontWeight: 600, letterSpacing: 0.2, textTransform: "uppercase" },
  input: { padding: "9px 11px", borderRadius: 8, border: "1px solid #DCE3E1", fontSize: 13.5, background: "#fff", color: "#12312D", outline: "none", width: "100%", boxSizing: "border-box" },
  primaryBtn: { display: "inline-flex", alignItems: "center", gap: 6, background: "#0F5E56", color: "#fff", border: "none", borderRadius: 8, padding: "9px 14px", fontSize: 13.5, fontWeight: 600, cursor: "pointer" },
  staffPickBtn: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 11px", borderRadius: 8, border: "1px solid #DCE3E1", background: "#FBFCFB", cursor: "pointer", fontSize: 13.5, color: "#12312D" },
  roleTag: { fontSize: 11, color: "#0F5E56", background: "#EAF3F1", padding: "2px 8px", borderRadius: 20 },
  navBtn: { display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", color: "#B9CBC8", padding: "9px 10px", borderRadius: 8, fontSize: 13.5, cursor: "pointer", textAlign: "left" },
  navBtnActive: { background: "rgba(255,255,255,0.08)", color: "#fff" },
  navBadge: { background: "#C97A2B", color: "#fff", fontSize: 10.5, fontWeight: 700, borderRadius: 10, padding: "1px 6px", flexShrink: 0 },
  signOutBtn: { display: "flex", alignItems: "center", gap: 6, background: "none", border: "1px solid rgba(255,255,255,0.15)", color: "#B9CBC8", borderRadius: 8, padding: "6px 10px", fontSize: 12, cursor: "pointer", width: "100%", justifyContent: "center" },
  statRow: { display: "flex", gap: 14, margin: "20px 0" },
  statCard: { flex: 1, display: "flex", alignItems: "center", gap: 12, background: "#fff", border: "1px solid #E4EAE8", borderRadius: 12, padding: 16 },
  statIconWrap: { width: 34, height: 34, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center" },
  card: { background: "#fff", border: "1px solid #E4EAE8", borderRadius: 12, padding: 18, marginBottom: 16 },
  pageHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", margin: "20px 0 16px" },
  h2: { fontFamily: "Fraunces, serif", fontSize: 22, color: "#12312D", margin: 0 },
  apptRow: { display: "flex", alignItems: "center", gap: 12, padding: "9px 12px", borderRadius: 9, border: "1px solid #EDF1F0", cursor: "pointer" },
  patientRow: { display: "flex", alignItems: "center", gap: 12, padding: "11px 12px", borderRadius: 10, border: "1px solid #E4EAE8", background: "#fff", cursor: "pointer" },
  avatarDot: { width: 30, height: 30, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  pill: { fontSize: 11, background: "#F1F4F3", color: "#5B6B68", padding: "2px 9px", borderRadius: 20 },
  allergyTag: { display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, background: "#FBE7E7", color: "#B23B3B", padding: "3px 9px", borderRadius: 20, fontWeight: 600 },
  mono: { fontFamily: "IBM Plex Mono, monospace", fontSize: 12.5, color: "#12312D" },
  backBtn: { display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", color: "#5B6B68", fontSize: 13, cursor: "pointer", padding: "16px 0 4px" },
  patientHeader: { display: "flex", alignItems: "center", gap: 14, padding: "14px 0 18px" },
  tabRow: { display: "flex", gap: 6, borderBottom: "1px solid #E4EAE8", marginBottom: 18 },
  tabBtn: { display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", borderBottom: "2px solid transparent", padding: "9px 6px", fontSize: 13, color: "#5B6B68", cursor: "pointer" },
  tabBtnActive: { color: "#0F5E56", borderBottom: "2px solid #0F5E56", fontWeight: 600 },
  entryCard: { border: "1px solid #EDF1F0", borderRadius: 10, padding: "12px 14px" },
  entryDate: { fontSize: 11, color: "#8A9793", fontFamily: "IBM Plex Mono, monospace", marginBottom: 4 },
  iconBtn: { background: "none", border: "none", color: "#8A9793", cursor: "pointer", padding: 4 },
  linkBtn: { display: "inline-flex", alignItems: "center", gap: 4, background: "none", border: "none", color: "#0F5E56", fontSize: 12.5, cursor: "pointer", padding: "2px 0 10px", fontWeight: 600 },
  suggestBox: { position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, background: "#fff", border: "1px solid #DCE3E1", borderRadius: 9, boxShadow: "0 10px 26px rgba(15,45,40,0.14)", zIndex: 20, maxHeight: 240, overflowY: "auto" },
  suggestItem: { padding: "8px 12px", cursor: "pointer", borderBottom: "1px solid #F1F4F3", color: "#12312D" },
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(15,41,37,0.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 },
  modalCard: { background: "#fff", borderRadius: 14, padding: 22, width: 460, maxHeight: "85vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(15,45,40,0.2)" },
  btnBusy: { opacity: 0.7, cursor: "wait" },
  savingPill: { position: "fixed", top: 14, right: 18, zIndex: 1000, display: "flex", alignItems: "center", gap: 8, background: "#12312D", color: "#fff", padding: "8px 14px", borderRadius: 999, fontSize: 12.5, boxShadow: "0 6px 20px rgba(0,0,0,0.22)", maxWidth: "min(92vw, 360px)" },
  savingSpinner: { width: 12, height: 12, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.35)", borderTopColor: "#fff", animation: "aamc-spin 0.8s linear infinite", flexShrink: 0 },
  toast: { position: "fixed", bottom: 22, left: "50%", transform: "translateX(-50%)", background: "#12312D", color: "#fff", padding: "10px 18px", borderRadius: 10, fontSize: 13, boxShadow: "0 8px 24px rgba(0,0,0,0.2)" },
  subNavRow: { display: "flex", gap: 8, marginBottom: 14 },
  subNavBtn: { background: "#F1F4F3", border: "1px solid #E4EAE8", color: "#5B6B68", borderRadius: 20, padding: "7px 14px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" },
  subNavBtnActive: { background: "#0F5E56", borderColor: "#0F5E56", color: "#fff" },
  pillToggle: { background: "#fff", border: "1px solid #DCE3E1", color: "#5B6B68", borderRadius: 20, padding: "6px 13px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" },
  pillToggleActive: { background: "#0F5E56", borderColor: "#0F5E56", color: "#fff" },
  checkItem: { display: "flex", gap: 6, alignItems: "flex-start", fontSize: 12.5, color: "#2A3B38", padding: "3px 0", breakInside: "avoid" },
  doseHint: { marginTop: 6, padding: "8px 10px", background: "#EAF3F1", border: "1px solid #CFE3DF", borderRadius: 8, fontSize: 12, color: "#12312D", lineHeight: 1.5 },
  doseHintBtn: { marginLeft: 8, background: "#0F5E56", color: "#fff", border: "none", borderRadius: 6, padding: "3px 9px", fontSize: 11.5, fontWeight: 600, cursor: "pointer" },
};

const globalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
  * { box-sizing: border-box; }
  input:focus, select:focus, textarea:focus, button:focus-visible {
    outline: 2px solid #0F5E56; outline-offset: 1px;
  }
  #rx-print-area, #cert-print-area, #exam-print-area, #lab-print-area { display: none; }
  @media print {
    body * { visibility: hidden; }
    #rx-print-area, #rx-print-area *, #cert-print-area, #cert-print-area *, #exam-print-area, #exam-print-area *, #lab-print-area, #lab-print-area * { visibility: visible; }
    #rx-print-area, #cert-print-area, #exam-print-area, #lab-print-area { display: block; position: absolute; top: 0; left: 0; width: 100%; }
    /* visibility: hidden above hides the rest of the app visually, but doesn't remove it from
       layout — so whatever view was open (a long patient list, say) still contributes its full
       height to the document, and the browser generates that many blank pages after the one
       real page. Collapsing html/body's own height here fixes that: the print area is
       positioned absolutely, so it isn't affected by its ancestor's height collapsing. */
    html, body { height: 0 !important; overflow: hidden !important; }
    @page { margin: 10mm; }
    /* The certificate is designed to fit within half of an A4 sheet (see printStylesHalf).
       The lab request targets true A6 portrait specifically (see printStylesLabA6), matching
       the clinic's existing quarter-A4 paper stock. The prescription targets 5x7in specifically
       (see printStylesRxA6) rather than true A6, because that's what Firefox actually lands on
       in practice for it — it doesn't reliably honor an exact custom size and falls back to the
       closest standard size already selected in its print dialog, so if A6 isn't offered as a
       standard option for the lab request either, the same kind of substitution (picking
       whatever's closest, then telling me what it was) is the way to resolve that. Either hint
       is a suggestion, not a guarantee, which is why every layout stays sized to look right
       whichever way it ends up printing. */
    @page half-sheet { size: A4 landscape; margin: 4mm; }
    @page rx-a6 { size: 5in 7in; margin: 3mm; }
    @page lab-a6 { size: 4in 6in; margin: 3mm; }
    #cert-print-area { page: half-sheet; }
    #rx-print-area { page: rx-a6; }
    #lab-print-area { page: lab-a6; }
  }
`;

/* ---------------- Print layout styles (matches clinic Rx pad / cert) ---------------- */
const printStyles = {
  page: { fontFamily: "Arial, Helvetica, sans-serif", color: "#111", padding: "8mm", maxWidth: "190mm" },
  headerRow: { display: "flex", alignItems: "center", gap: 14, borderBottom: "2px solid #0F5E56", paddingBottom: 10, marginBottom: 12 },
  logoCircle: { width: 50, height: 50, borderRadius: "50%", border: "2px solid #0F5E56", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  clinicName: { fontSize: 19, fontWeight: 800, color: "#0F5E56", letterSpacing: 0.3 },
  clinicSub: { fontSize: 11.5, color: "#333" },
  fieldsRow: { display: "flex", gap: 24, marginBottom: 14 },
  fieldsCol: { flex: 1, display: "flex", flexDirection: "column", gap: 6 },
  fieldLine: { fontSize: 12.5, borderBottom: "1px solid #999", paddingBottom: 2 },
  rxMark: { fontSize: 34, fontWeight: 800, color: "#555", margin: "6px 0 14px" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 12 },
  th: { border: "1px solid #333", padding: "5px 6px", background: "#F1F4F3", textAlign: "left", fontSize: 11.5 },
  td: { border: "1px solid #333", padding: "6px 6px", verticalAlign: "top" },
  tdCenter: { border: "1px solid #333", padding: "6px 6px", textAlign: "center", verticalAlign: "top" },
  footerRow: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 34 },
  followUp: { fontSize: 12.5 },
  signatureBlock: { textAlign: "center", minWidth: 180 },
  signatureLine: { borderTop: "1px solid #333", paddingTop: 4, fontSize: 12.5, fontWeight: 600 },
  certTitle: { textAlign: "center", fontSize: 17, fontWeight: 800, marginTop: 8, letterSpacing: 0.5 },
  blank: { display: "inline-block", borderBottom: "1px solid #333", padding: "0 4px 1px", fontWeight: 600 },
  ruledBlock: { fontSize: 12.5, lineHeight: 2.1, borderBottom: "1px solid #999", minHeight: 68, marginTop: 4, whiteSpace: "pre-wrap" },
  examHeader: { textAlign: "center", borderBottom: "2px solid #111", paddingBottom: 10, marginBottom: 4 },
  captionLabel: { fontSize: 10, color: "#555", textAlign: "center", marginTop: 2 },
  checkGrid: { columns: 3, WebkitColumns: 3, columnGap: 20, fontSize: 11.5, marginTop: 4 },
  checkLine: { breakInside: "avoid", padding: "2px 0" },
};

// Compact print styles shared by the prescription and the lab/diagnostic request — sized to
// comfortably fit within HALF of an A4 sheet (the top half, if a full sheet comes out of the
// printer), since browsers don't reliably honor a custom small paper size in the print dialog
// itself — Firefox in particular tends to fall back to whatever's selected there (usually A4)
// regardless of what a stylesheet asks for. A visible dashed line marks where to cut.
// Print styles specifically for the prescription. Actually targets 5x7in (127mm x 178mm)
// in portrait — not true A6 (105mm x 148.5mm) — because Firefox doesn't reliably honor an
// exact custom @page size and instead falls back to the closest standard size selected in its
// print dialog, and 5x7in is that closest standard match. Sizing here is calibrated to that
// real, larger canvas so it actually fills it, not to the smaller nominal A6 that was never
// the real print target. Certificates and lab requests use the separate printStylesHalf below
// and are unaffected by this — this only applies to the prescription. The parts that don't
// depend on how many medications are on the prescription live here; the table itself is sized
// dynamically by getRxDensityTier below, since a 1-medication prescription and a 6-medication
// one need genuinely different treatment to both look right on a page this size.
const printStylesRxA6 = {
  page: { fontFamily: "Arial, Helvetica, sans-serif", color: "#111", padding: "5mm 5.5mm", width: "115mm", boxSizing: "border-box" },
  headerRow: { display: "flex", alignItems: "center", borderBottom: "1.5px solid #0F5E56", paddingBottom: 5, marginBottom: 6 },
  logoCircle: { width: 31, height: 31, borderRadius: "50%", border: "1.5px solid #0F5E56", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  headerSpacer: { width: 31, flexShrink: 0 },
  headerTextCol: { flex: 1, textAlign: "center", minWidth: 0 },
  clinicName: { fontSize: 15, fontWeight: 800, color: "#0F5E56", letterSpacing: 0.1, lineHeight: 1.15, whiteSpace: "nowrap" },
  clinicSub: { fontSize: 11.5, color: "#333", lineHeight: 1.25 },
  fieldsCol: { display: "flex", flexDirection: "column", gap: 3, marginBottom: 6 },
  fieldLine: { fontSize: 9.5, borderBottom: "1px solid #999", paddingBottom: 1 },
  footerRow: { marginTop: 10 },
  followUp: { fontSize: 9.5, marginBottom: 5 },
  signatureRow: { display: "flex", justifyContent: "flex-end" },
  signatureBlock: { textAlign: "center", minWidth: 120 },
  signatureSpace: { height: 31 },
  signatureLine: { borderTop: "1px solid #333", paddingTop: 4, fontSize: 10, fontWeight: 600 },
};

// Picks how spacious or compact the medication table gets, purely based on how many
// medications are actually on this prescription — a short list gets to breathe and use the
// extra room on the page; a long one shrinks step by step to still fit on one A6 sheet,
// stopping at a floor that's tight but still meant to be legible, not a font size that just
// happens to fit.
function getRxDensityTier(medCount) {
  if (medCount <= 2) return { rxMark: 31, tableFont: 14, medNameFont: 20, thFont: 12, cellPad: "7px 5px", indicationFont: 11 };
  if (medCount <= 3) return { rxMark: 26, tableFont: 12, medNameFont: 18, thFont: 11, cellPad: "5.5px 4px", indicationFont: 9.5 };
  if (medCount <= 4) return { rxMark: 23, tableFont: 11, medNameFont: 16, thFont: 9.5, cellPad: "4.5px 3.5px", indicationFont: 8.75 };
  if (medCount <= 6) return { rxMark: 19, tableFont: 9.5, medNameFont: 14.5, thFont: 8.75, cellPad: "3px 3px", indicationFont: 8 };
  return { rxMark: 17, tableFont: 8.5, medNameFont: 13, thFont: 8, cellPad: "2.2px 2.5px", indicationFont: 7.5 };
}

// Print styles specifically for the lab/diagnostic request, sized for true A6 (105mm x
// 148.5mm) portrait — one quarter of an A4 sheet, matching the clinic's existing
// pre-printed paper stock. This is a fixed, single size rather than a density-tier system
// like the prescription's: the checklist is always the same fixed set of tests, not a
// variable number of medications, so one carefully-sized layout covers every print.
// Certificates keep using the separate printStylesHalf below and are unaffected by this.
const printStylesLabA6 = {
  // 4x6in portrait (101.6 x 152.4mm) minus the 3mm page margin on every side. Height (141mm) is set under the A6 printable height (142.5mm), the shorter of the two sizes the clinic uses, so it fits 4x6 and A6 alike. It is a
  // hair under the printable height so it can never spill onto a second sheet; the checklist
  // takes whatever height is left (flex: 1) and spreads its rows evenly through it, so the page
  // is filled from header to signature.
  page: { fontFamily: "Arial, Helvetica, sans-serif", color: "#111", padding: "1mm 1.5mm", width: "95mm", height: "141mm", boxSizing: "border-box", display: "flex", flexDirection: "column", overflow: "hidden" },
  headerRow: { display: "flex", alignItems: "center", borderBottom: "2px solid #0F5E56", paddingBottom: 6, marginBottom: 8 },
  logoCircle: { width: 40, height: 40, borderRadius: "50%", border: "2px solid #0F5E56", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  headerSpacer: { width: 40, flexShrink: 0 },
  headerTextCol: { flex: 1, textAlign: "center", minWidth: 0 },
  clinicName: { fontSize: 16.5, fontWeight: 800, color: "#0F5E56", letterSpacing: 0.1, lineHeight: 1.15 },
  clinicSub: { fontSize: 10.5, color: "#333", lineHeight: 1.25 },
  title: { textAlign: "center", fontSize: 14, fontWeight: 800, letterSpacing: 0.5, marginTop: 4, lineHeight: 1.3 },
  fieldLine: { fontSize: 12, marginTop: 7 },
  checklistWrap: { display: "flex", gap: 10, marginTop: 10, flex: 1, minHeight: 0 },
  checklistCol: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", fontSize: 11.5, lineHeight: 1.2, minWidth: 0 },
  checkRow: { whiteSpace: "nowrap" },
  listWrap: { display: "flex", gap: 10, marginTop: 10, flex: 1, minHeight: 0 },
  listCol: { flex: 1, display: "flex", flexDirection: "column", minWidth: 0 },
  listRow: { paddingLeft: "0.9em", textIndent: "-0.9em", overflowWrap: "anywhere" },
  signatureBlock: { textAlign: "center", minWidth: 120 },
  signatureLine: { borderTop: "1.5px solid #333", paddingTop: 3, fontSize: 12, fontWeight: 600 },
};

const printStylesHalf = {
  page: { fontFamily: "Arial, Helvetica, sans-serif", color: "#111", padding: "9mm 11mm", maxWidth: "198mm", boxSizing: "border-box" },
  headerRow: { display: "flex", alignItems: "center", gap: 15, borderBottom: "2.5px solid #0F5E56", paddingBottom: 9, marginBottom: 11 },
  logoCircle: { width: 54, height: 54, borderRadius: "50%", border: "2.5px solid #0F5E56", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  clinicName: { fontSize: 25, fontWeight: 800, color: "#0F5E56", letterSpacing: 0.3, lineHeight: 1.15 },
  clinicSub: { fontSize: 16, color: "#333", lineHeight: 1.25 },
  fieldsRow: { display: "flex", gap: 26, marginBottom: 13 },
  fieldsCol: { flex: 1, display: "flex", flexDirection: "column", gap: 6 },
  fieldLine: { fontSize: 16, borderBottom: "1.5px solid #999", paddingBottom: 2 },
  rxMark: { fontSize: 38, fontWeight: 800, color: "#555", margin: "7px 0 13px" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 16 },
  th: { border: "1.5px solid #333", padding: "5px 6px", background: "#F1F4F3", textAlign: "left", fontSize: 15 },
  td: { border: "1.5px solid #333", padding: "6px 6px", verticalAlign: "top" },
  tdCenter: { border: "1.5px solid #333", padding: "6px 6px", textAlign: "center", verticalAlign: "top" },
  footerRow: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 26 },
  followUp: { fontSize: 16 },
  signatureBlock: { textAlign: "center", minWidth: 190 },
  signatureLine: { borderTop: "1.5px solid #333", paddingTop: 6, fontSize: 16, fontWeight: 600 },
  certTitle: { textAlign: "center", fontSize: 23, fontWeight: 800, marginTop: 9, letterSpacing: 0.6 },
  ruledBlock: { fontSize: 16, lineHeight: 1.7, borderBottom: "1.5px solid #999", minHeight: 50, marginTop: 4, whiteSpace: "pre-wrap" },
};
