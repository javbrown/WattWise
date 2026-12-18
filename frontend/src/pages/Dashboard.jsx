import { useState, useEffect } from "react";
import { getCarbonIntensity } from "../services/carbonServices";
import { CarbonIntensity } from "../components/CarbonIntensity";
import { IntensityTimeline } from "../components/IntensityTimeline";
import NavBar from "../components/NavBar";
import { getElectricityPrices } from "../services/electricityService";
import { ElectricityPrice } from "../components/ElectricityPrice";
import { EnergyChart } from "../components/EnergyChart";

export function Dashboard() {

    const [carbonData, setCarbonData] = useState(null);
    const [selectedPeriod, setSelectedPeriod] = useState(null);
    const [electricityData, setElectricityData] = useState(null);

    useEffect(() => {

        async function fetchData() {
            const token = localStorage.getItem("token");

            try {
                const data = await getCarbonIntensity(token);

                setCarbonData(data);

                // Initially select the current period
                const currentTime = new Date();

                const currentPeriod = data.data.find((period) => {
                    return (
                        new Date(period.from) <= currentTime &&
                        new Date(period.to) > currentTime
                    );
                });

                setSelectedPeriod(currentPeriod || data.data[0]);
                

            } catch (error) {
                console.error(error);
            }
        }

        async function fetchElectricityData() {
            try {
                const data = await getElectricityPrices();
                setElectricityData(data);
            } catch (error) {
                console.error(error);
            }
        }

        fetchData();
        fetchElectricityData();
    }, []);

    if (!carbonData || !selectedPeriod) {
        return <p>Loading carbon intensity...</p>;
    }

    const selectedPrice = electricityData?.prices?.find(
        (slot) =>
            new Date(slot.valid_from).getTime() ===
            new Date(selectedPeriod.from).getTime()
    );

    const regionName = carbonData.region

    return (
        <>
        <NavBar/>
        <div className="container mt-5">

            <CarbonIntensity period={selectedPeriod} regionName={regionName} />

            <div className="my-4">
                <ElectricityPrice
                    tariff={electricityData?.tariff || "Loading tariff..."}
                    priceSlot={selectedPrice}
                    selectedPeriod={selectedPeriod}
                />
            </div>

            <IntensityTimeline
                periods={carbonData.data}
                selectedPeriod={selectedPeriod}
                onSelectPeriod={setSelectedPeriod}
            />

            <EnergyChart
                carbonPeriods={carbonData.data}
                regionName={regionName}
                electricityPrices={electricityData?.prices || []}
            />

        </div>
        </>
    );
}
