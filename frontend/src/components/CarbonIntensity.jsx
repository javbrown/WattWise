
export function CarbonIntensity(props) {
    return (
        <div className="card shadow-sm text-center p-4">
            <h2>Carbon Intensity</h2>

            {props.regionName ? <h3>{props.regionName}</h3> : <h3>National</h3>}

            <h3>
                {props.period.intensity.index}
            </h3>

            <h1>
                {props.period.intensity.forecast} gCO2/kWh
            </h1>

            <p>
                {new Date(props.period.from).toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit"
                })}
            </p>
        </div>
    );
}
