import { useState } from "react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ReferenceLine,
} from "recharts";
import { buildChartData } from "../utils/chartData";

function formatPercent(value) {
    if (value === null || value === undefined) return "N/A";
    const sign = value > 0 ? "+" : "";
    return `${sign}${value}%`;
}

function CustomTooltip({ active, payload, label, showCarbon, showPrice }) {
    if (!active || !payload || payload.length === 0) return null;

    const slot = payload[0].payload;

    return (
        <div className="bg-white border rounded p-2 shadow-sm small">
            <p className="fw-bold mb-1">{label}</p>

            {showCarbon && (
                <p className="mb-1" style={{ color: "#198754" }}>
                    Carbon: <strong>{slot.carbon} gCO2/kWh</strong> (
                    {formatPercent(slot.carbonPct)} vs avg)
                </p>
            )}

            {showPrice && (
                <p className="mb-0" style={{ color: "#0d6efd" }}>
                    Price:{" "}
                    <strong>
                        {slot.price !== null
                            ? `${slot.price} p/kWh`
                            : "Unavailable"}
                    </strong>{" "}
                    {slot.price !== null &&
                        `(${formatPercent(slot.pricePct)} vs avg)`}
                </p>
            )}
        </div>
    );
}

export function EnergyChart({ carbonPeriods = [], electricityPrices = [], regionName }) {
    const [visibleSeries, setVisibleSeries] = useState("both"); // "both" | "carbon" | "price"
    const [viewMode, setViewMode] = useState("relative"); // "relative" | "actual"

    const { data, meanCarbon, meanPrice } = buildChartData(
        carbonPeriods,
        electricityPrices
    );

    const showCarbon = visibleSeries === "both" || visibleSeries === "carbon";
    const showPrice = visibleSeries === "both" || visibleSeries === "price";

    return (
        <div className="card shadow-sm p-4 my-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                    <h4 className="mb-0">24-Hour Carbon vs Electricity Price</h4>
                    <small className="text-muted">
                        24h Averages:{" "}
                        {meanCarbon !== null ? `${meanCarbon} gCO2/kWh` : "N/A"}{" "}
                        | {meanPrice !== null ? `${meanPrice} p/kWh` : "N/A"}
                    </small>
                </div>

                <div className="d-flex flex-wrap gap-2">
                    {/* Toggle which lines are displayed */}
                    <div className="btn-group btn-group-sm" role="group" aria-label="Series selector">
                        <button
                            type="button"
                            className={`btn ${
                                visibleSeries === "both"
                                    ? "btn-primary"
                                    : "btn-outline-secondary"
                            }`}
                            onClick={() => setVisibleSeries("both")}
                        >
                            Both
                        </button>
                        <button
                            type="button"
                            className={`btn ${
                                visibleSeries === "carbon"
                                    ? "btn-success"
                                    : "btn-outline-secondary"
                            }`}
                            onClick={() => setVisibleSeries("carbon")}
                        >
                            Carbon
                        </button>
                        <button
                            type="button"
                            className={`btn ${
                                visibleSeries === "price"
                                    ? "btn-primary"
                                    : "btn-outline-secondary"
                            }`}
                            onClick={() => setVisibleSeries("price")}
                        >
                            Price
                        </button>
                    </div>

                    {/* Toggle % vs Average vs Actual Values */}
                    <div className="btn-group btn-group-sm" role="group" aria-label="Chart mode selector">
                        <button
                            type="button"
                            className={`btn ${
                                viewMode === "relative"
                                    ? "btn-dark"
                                    : "btn-outline-secondary"
                            }`}
                            onClick={() => setViewMode("relative")}
                        >
                            % vs Avg
                        </button>
                        <button
                            type="button"
                            className={`btn ${
                                viewMode === "actual"
                                    ? "btn-dark"
                                    : "btn-outline-secondary"
                            }`}
                            onClick={() => setViewMode("actual")}
                        >
                            Actual Values
                        </button>
                    </div>
                </div>
            </div>

            <div style={{ width: "100%", height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={data}
                        margin={{ top: 10, right: 20, left: 10, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" minTickGap={25} />

                        {viewMode === "relative" ? (
                            <>
                                <YAxis
                                    yAxisId="relative"
                                    tickFormatter={(val) => `${val}%`}
                                />
                                <ReferenceLine
                                    yAxisId="relative"
                                    y={0}
                                    stroke="#6c757d"
                                    strokeDasharray="5 5"
                                    label={{
                                        value: "24h Avg (0%)",
                                        position: "insideTopRight",
                                        fill: "#6c757d",
                                        fontSize: 12,
                                    }}
                                />
                            </>
                        ) : (
                            <>
                                {showCarbon && (
                                    <YAxis
                                        yAxisId="carbon"
                                        orientation="left"
                                        stroke="#198754"
                                        unit=" g"
                                    />
                                )}
                                {showPrice && (
                                    <YAxis
                                        yAxisId="price"
                                        orientation={showCarbon ? "right" : "left"}
                                        stroke="#0d6efd"
                                        unit="p"
                                    />
                                )}
                                {showCarbon && meanCarbon !== null && (
                                    <ReferenceLine
                                        yAxisId="carbon"
                                        y={meanCarbon}
                                        stroke="#198754"
                                        strokeDasharray="4 4"
                                    />
                                )}
                                {showPrice && meanPrice !== null && (
                                    <ReferenceLine
                                        yAxisId="price"
                                        y={meanPrice}
                                        stroke="#0d6efd"
                                        strokeDasharray="4 4"
                                    />
                                )}
                            </>
                        )}

                        <Tooltip
                            content={
                                <CustomTooltip
                                    showCarbon={showCarbon}
                                    showPrice={showPrice}
                                />
                            }
                        />
                        <Legend />

                        {showCarbon && (
                            <Line
                                yAxisId={
                                    viewMode === "relative" ? "relative" : "carbon"
                                }
                                type="monotone"
                                dataKey={
                                    viewMode === "relative" ? "carbonPct" : "carbon"
                                }
                                name={regionName ? `Carbon Intensity ${regionName}` : "Carbon Intensity"}
                                stroke="#198754"
                                strokeWidth={2}
                                dot={false}
                            />
                        )}

                        {showPrice && (
                            <Line
                                yAxisId={
                                    viewMode === "relative" ? "relative" : "price"
                                }
                                type="monotone"
                                dataKey={
                                    viewMode === "relative" ? "pricePct" : "price"
                                }
                                name="Electricity Price"
                                stroke="#0d6efd"
                                strokeWidth={2}
                                dot={false}
                            />
                        )}
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}