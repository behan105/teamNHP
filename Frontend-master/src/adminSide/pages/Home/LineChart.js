import ReactApexChart from "react-apexcharts";
import { Select, DatePicker } from "antd";
import dayjs from "dayjs";
import lineChart from "./configs/lineChart";
import { useEffect, useState } from "react";
import { getDoanhThuKhoangService } from "../../../services/orderServices";

const { RangePicker } = DatePicker;

const PRESET_OPTIONS = [
    { label: "15 ngày gần đây", value: "15d" },
    { label: "1 tháng gần đây", value: "1m" },
    { label: "6 tháng gần đây", value: "6m" },
    { label: "1 năm gần đây", value: "1y" },
    { label: "Tùy chọn khoảng ngày", value: "custom" },
];

const getPresetRange = (preset) => {
    const to = dayjs();
    switch (preset) {
        case "15d":
            return [to.subtract(14, "day"), to];
        case "1m":
            return [to.subtract(1, "month"), to];
        case "6m":
            return [to.subtract(6, "month"), to];
        case "1y":
            return [to.subtract(1, "year"), to];
        default:
            return [to.subtract(14, "day"), to];
    }
};

const LineChart = ({ onRangeChange }) => {
    const [preset, setPreset] = useState("15d");
    const [customRange, setCustomRange] = useState(null);
    const [labels, setLabels] = useState([]);
    const [values, setValues] = useState([]);

    const fetchData = async (tuNgay, denNgay) => {
        try {
            const respone = await getDoanhThuKhoangService(
                tuNgay.format("YYYY-MM-DD"),
                denNgay.format("YYYY-MM-DD")
            );
            if (respone.data.status === 200) {
                setLabels(respone.data.data.labels);
                setValues(respone.data.data.values);
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        let from, to;
        if (preset === "custom") {
            if (!customRange) return;
            [from, to] = customRange;
        } else {
            [from, to] = getPresetRange(preset);
        }
        fetchData(from, to);
        onRangeChange?.(from, to);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [preset, customRange]);

    const result = lineChart(values, labels);
    return (
        <>
            <div
                className="linechart"
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 12,
                }}
            >
                <h1 className="admin-h1">Thống kê doanh thu</h1>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <Select
                        options={PRESET_OPTIONS}
                        value={preset}
                        onChange={setPreset}
                        style={{ minWidth: 200 }}
                    />
                    {preset === "custom" && (
                        <RangePicker
                            value={customRange}
                            onChange={(value) => setCustomRange(value)}
                            format="DD/MM/YYYY"
                        />
                    )}
                </div>
            </div>

            <ReactApexChart
                className="full-width"
                options={result.options}
                series={result.series}
                type="area"
                height={350}
                width={"100%"}
            />
        </>
    );
}

export default LineChart;
