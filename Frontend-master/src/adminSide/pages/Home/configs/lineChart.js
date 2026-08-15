import { VND } from "../../../../utils/convertVND";

const lineChart = (values, labels) => ( {
    series: [
        {
            name: "Doanh thu",
            data: values,
            offsetY: 0,
        },
    ],

    options: {
        chart: {
            width: "100%",
            height: 350,
            type: "area",
            toolbar: {
                show: false,
            },
        },

        legend: {
            show: false,
        },

        dataLabels: {
            enabled: false,
        },
        stroke: {
            curve: "smooth",
        },

        yaxis: {
            labels: {
                style: {
                    fontSize: "14px",
                    fontWeight: 600,
                    colors: ["#8c8c8c"],
                },
            },
        },

        xaxis: {
            labels: {
                style: {
                    fontSize: "12px",
                    fontWeight: 600,
                    colors: "#8c8c8c",
                },
                rotate: -45,
            },
            categories: labels,
        },

        tooltip: {
            y: {
                formatter: function (val) {
                    return VND.format(val);
                },
            },
        },
    },
});

export default lineChart;
