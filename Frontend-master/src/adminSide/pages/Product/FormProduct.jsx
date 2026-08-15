import { Button, Select } from "antd";
import { VND } from "../../../utils/convertVND";
import { useFormik } from "formik";
import React, { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
export default function FormProduct(props) {
    const { initialData, submitForm } = props;
    const navigate = useNavigate();
    const categories = useSelector((state) => state.category.categories);
    const user = JSON.parse(localStorage.getItem("user"));
    const imgReview = useRef(null);
    const handleUpImage = async (e) => {
        showImgProduct(e.target.files[0]);
        let imgArr = [];
        const formData = new FormData();
        formData.append("file", e.target.files[0]);
        formData.append("upload_preset", "kpmcyaxr");
        formData.append("cloud_name", "df6mryfkp");
        const res = await fetch(
            "https://api.cloudinary.com/v1_1/df6mryfkp/image/upload",
            {
                method: "POST",
                body: formData,
            }
        );

        const result = await res.json();
        imgArr.push({
            public_id: result.public_id,
            url: result.secure_url,
        });
        setImage(imgArr[0].url);
    };
    const formik = useFormik({
        initialValues: {
            ...initialData,
            discountPercent: initialData.discountPercent || "",
        },

        validationSchema: Yup.object().shape({
            name: Yup.string().required("Tên sản phẩm không được để trống!"),

            price: Yup.string().required("Giá sản phẩm không được để trống!"),
            quantity: Yup.string()
                .required("Số lượng sản phẩm không được để trống!")
                .test('non-negative', 'Số lượng không được âm', value => {
                    return parseInt(value) >= 0;
                }),
            discountPercent: Yup.string()
                .test('valid-discount', 'Phần trăm giảm giá phải từ 0 đến 90', (value) => {
                    if (value === undefined || value === null || value === "") return true;
                    const num = parseFloat(value);
                    return !isNaN(num) && num >= 0 && num <= 90;
                }),
            detail: Yup.string().required(
                "Chi tiết sản phẩm không được để trống!"
            ),
            idCategory: Yup.string().required(
                "Loại sản phẩm không được để trống!"
            ),
        }),

        onSubmit: async (values) => {
            var _image = "";
            if (image) {
                _image = image;
            } else {
                _image = values.pathImg;
            }
            const discountPercentNumber = Number(values.discountPercent) || 0;
            const priceNumber = Number(values.price) || 0;
            const priceSale = discountPercentNumber > 0
                ? Math.round(priceNumber * (100 - discountPercentNumber) / 100)
                : priceNumber;

            let data = { 
                ...values, 
                pathImg: _image, 
                idUser: user.id, 
                type,
                discountPercent: discountPercentNumber,
                priceSale,
            };
            delete data.slug;
            delete data.categoryName;
            submitForm(data);
        },
    });
    const { values, errors, handleChange, handleSubmit } = formik;
    const [type, setType] = useState(values.type);
    const [image, setImage] = useState();

    const showImgProduct = (fileToLoad) => {
        let fileReader = new FileReader();
        fileReader.onload = function (fileLoadEvent) {
            let srcData = fileLoadEvent.target.result;
            imgReview.current.src = srcData;
            imgReview.current.style.display = "block";
        };
        fileReader.readAsDataURL(fileToLoad);
    };

    const styleImgReview = {
        display: values.pathImg ? "block" : "none",
        width: "240px",
    };
    return (
        <div className="container mt-5" style={{ maxWidth: "600px" }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
                <img
                    src={values.pathImg}
                    alt="img_product"
                    ref={imgReview}
                    style={styleImgReview}
                />
            </div>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <h5 htmlFor="imgProduct" className="form-label">
                        Hình ảnh sản phẩm
                    </h5>
                    <input
                        className="form-control"
                        id="imgProduct"
                        name="pathImg"
                        type="file"
                        accept=".jpg, .png"
                        onChange={(event) => handleUpImage(event)}
                    />
                    <span className="text-danger">{errors.pathImg}</span>
                </div>

                <div className="form-group">
                    <h5 style={{ marginBottom: "10px" }} htmlFor="name_product">
                        Tên sản phẩm
                    </h5>
                    <input
                        onChange={handleChange}
                        type="text"
                        className="form-control"
                        id="name_product"
                        name="name"
                        aria-describedby="validationName"
                        value={values.name}
                    />
                    <span className="text-danger">{errors.name}</span>
                </div>

                <div className="form-group">
                    <h5 style={{ marginBottom: "10px" }} htmlFor="price">
                        Giá sản phẩm
                    </h5>
                    <input
                        onChange={handleChange}
                        type="text"
                        className="form-control"
                        id="price"
                        name="price"
                        value={values.price}
                    />
                    <span className="text-danger">{errors.price}</span>
                </div>
                <div className="form-group">
                    <h5 style={{ marginBottom: "10px" }} htmlFor="discountPercent">
                        Giảm giá (%)
                    </h5>
                    <input
                        onChange={handleChange}
                        type="number"
                        min="0"
                        max="90"
                        className="form-control"
                        id="discountPercent"
                        name="discountPercent"
                        value={values.discountPercent}
                        placeholder="Nhập phần trăm giảm giá (0-90%)"
                    />
                    <span className="text-danger">{errors.discountPercent}</span>
                    <div style={{ marginTop: "6px", color: "#555" }}>
                        Giá sau giảm: <strong>{VND.format(((Number(values.discountPercent)||0) > 0 ? Math.round((Number(values.price)||0) * (100 - (Number(values.discountPercent)||0)) / 100) : (Number(values.price)||0)))}</strong>
                    </div>
                </div>
                <div className="form-group">
                    <h5 style={{ marginBottom: "10px" }} htmlFor="quantity">
                        Số lượng sản phẩm
                    </h5>
                    <input
                        onChange={handleChange}
                        type="number"
                        min="0"
                        className="form-control"
                        id="quantity"
                        name="quantity"
                        value={values.quantity}
                        placeholder="Nhập số lượng sản phẩm"
                    />
                    <span className="text-danger">{errors.quantity}</span>
                    {values.quantity === "0" && (
                        <div style={{ 
                            color: 'orange', 
                            fontSize: '14px', 
                            marginTop: '5px',
                            fontStyle: 'italic'
                        }}>
                            ⚠️ Sản phẩm sẽ được đánh dấu là "không còn hàng" khi số lượng = 0
                        </div>
                    )}
                </div>
                <div className="form-group">
                    <h5 style={{ marginBottom: "10px" }} htmlFor="type">
                        Chi tiết sản phẩm
                    </h5>
                    <textarea
                        className="form-control"
                        id="exampleFormControlTextarea1"
                        rows="3"
                        name="detail"
                        onChange={handleChange}
                        value={values.detail}
                    ></textarea>
                    <span className="text-danger">{errors.detail}</span>
                </div>
                <div className="form-group">
                    <h5 style={{ marginBottom: "10px" }} htmlFor="description">
                        Kiểu sản phẩm
                    </h5>
                    <Select
                        placeholder="Chọn kiểu sản phẩm"
                        onChange={(value) => setType(value)}
                        filterOption={(input, option) =>
                            (option?.label ?? "")
                                .toLowerCase()
                                .includes(input.toLowerCase())
                        }
                        value={type}
                        options={[
                            {
                                value: "Dép Quai Ngang",
                                label: "Dép Quai Ngang",
                            },
                            {
                                value: "Dép Xỏ Ngón",
                                label: "Dép Xỏ Ngón",
                            },
                            {
                                value: "Giày Thể Thao",
                                label: "Giày Thể Thao",
                            },
                            {
                                value: "Giày Da",
                                label: "Giày Da",
                            },
                        ]}
                    />
                </div>

                <div className="form-group">
                    <h5 style={{ marginBottom: "10px" }} htmlFor="idCategory">
                        Loại sản phẩm
                    </h5>
                    <select
                        className="custom-select"
                        name="idCategory"
                        onChange={handleChange}
                        value={values.idCategory}
                    >
                        <option>Chọn loại sản phẩm</option>
                        {categories.map((category, index) => {
                            return (
                                <option key={index} value={category.id}>
                                    {category.name}
                                </option>
                            );
                        })}
                    </select>
                    <span className="text-danger">{errors.idCategory}</span>
                </div>

                <Button
                    type="primary"
                    block
                    htmlType="submit"
                    style={{ fontSize: "16px", marginBottom: "40px" }}
                >
                    Lưu
                </Button>
            </form>
        </div>
    );
}
