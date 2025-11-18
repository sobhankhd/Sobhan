import {
  Avatar,
  Button,
  Flex,
  Icon,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
} from "@chakra-ui/react";
import {
  Button as AntdButton,
  Checkbox,
  Col,
  DatePicker,
  Divider,
  Input,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Spin,
  Typography,
} from "antd";
import { Alert } from "components/Alert/Alert";
import { Controller } from "Controller/Controller";
import { Rules } from "errorHandling/Rules";
import { useEffect, useMemo, useState } from "react";
import { FaPlus } from "react-icons/fa";
import {
  useGlobalFilter,
  usePagination,
  useSortBy,
  useTable,
} from "react-table";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
const { Option } = Select;
const { Title } = Typography;
function getWindowDimensions() {
  const { innerWidth: width, innerHeight: height } = window;
  return {
    width,
    height,
  };
}

function MemberTable(props) {
  // windows width
  const [windowDimensions, setWindowDimensions] = useState(
    getWindowDimensions()
  );
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openModalEdit, setOpenModalEdit] = useState(false);
  const [openModalContactPerson, setOpenModalContactPerson] = useState(false);
  const [selectedContactPerson, setSelectedContactPerson] = useState(null);

  const handleCloseModalContactPerson = () => {
    setSelectedContactPerson(null);
    setOpenModalContactPerson(false);
  };

  useEffect(() => {
    checkAccount();

    function handleResize() {
      setWindowDimensions(getWindowDimensions());
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const { columnsData, tableData } = props;
  const columns = useMemo(() => columnsData, [columnsData]);
  const [loadingCreate, setLoadingCreate] = useState(false);

  const data = useMemo(() => tableData, [tableData]);
  const iconColor = useColorModeValue("brand.500", "white");
  const bgButton = useColorModeValue("secondaryGray.300", "whiteAlpha.100");

  const bgHover = useColorModeValue(
    { bg: "secondaryGray.400" },
    { bg: "whiteAlpha.50" }
  );
  const bgFocus = useColorModeValue(
    { bg: "secondaryGray.300" },
    { bg: "whiteAlpha.100" }
  );
  const tableInstance = useTable(
    {
      columns,
      data,
    },
    useGlobalFilter,
    useSortBy,
    usePagination
  );

  const { getTableProps, getTableBodyProps, headerGroups, page, prepareRow } =
    tableInstance;

  const textColor = useColorModeValue("navy.700", "white");
  const textColorSecondary = useColorModeValue("secondaryGray.600", "white");

  const handleCloseEditMember = async () => {
    setOpenModalEdit(false);
    setBasicEditValues({
      first_name: "",
      last_name: "",
      address: "",
      city: "",
      state: "",
      email: "",
      phone: "",
      zip_code: "",
      country: "ca",
      dateOfBirth: null,
    });
  };

  const handleDeleteMember = async (id) => {
    console.log(id);
    const response = await Controller.deleteBusinessMember(id);

    if (response.status < 250) {
      message.success("Business Member deleted successfully!");
      props.getMemberData();
    } else {
      message.error("Error deleting member");
    }
  };

  // state
  const [basicEditValues, setBasicEditValues] = useState({
    contact_first_name: "",
    contact_last_name: "",
    business_name: "",
    address: "",
    city: "",
    state: "",
    business_email: "",
    contact_email: "",
    business_phone: "",
    contact_phone: "",
    zip_code: "",
    country: "ca",
    dateOfBirth: null,
    id: -1,
  });
  const [visibleCreateMemberModal, setVisibleCreateMemberModal] =
    useState(false);
  const [newMember, setNewMember] = useState({
    business_name: "",
    address: "",
    city: "",
    state: "",
    email: "",
    phone: "",
    contact_person: {
      first_name: "",
      last_name: "",
      phone: "",
      email: "",
    },
  });
  const [permission, setPermission] = useState("loading");
  const [position, setPosition] = useState("add");
  // functions

  const checkAccount = async () => {
    const response = await Controller.checkConnectedAccount();
    if (!response.detail) {
      setPermission(false);
    } else if (!response.detail.is_verified) {
      setPermission(false);
    } else {
      setPermission(false);
    }
  };

  const handleChangeEdit = (e) => {
    const { name, value } = e.target;
    setBasicEditValues({
      ...basicEditValues,
      [name]: value,
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Handle nested fields (contact_person.*)
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setNewMember((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      // Handle top-level fields
      setNewMember((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleEditMember = async () => {
    setLoadingCreate(true);
    try {
      const temp = {
        business_name: basicEditValues.business_name,
        ...basicEditValues,
        id: basicEditValues.id,
        zip_code: basicEditValues?.zip_code,
        contact_person: {
          first_name: basicEditValues?.contact_first_name,
          email: basicEditValues?.contact_email,
          phone: basicEditValues?.contact_phone,
          last_name: basicEditValues?.contact_last_name,

        },
        //"fullname": basicEditValues.first_name + " " + basicEditValues.last_name,
        //address1: basicEditValues.address,
        //postalCode: basicEditValues.zip_code,
      };

      delete temp.customer_plan;
      delete temp.profile_picture;
      delete temp.id;

      const response = await Controller.editBusinessMember(
        temp,
        basicEditValues.id
      );
      if (response.status < 250) {
        Alert.openNotification(
          response?.message ? response?.message : "Successful",
          "success"
        );
        props.getMemberData();
        setOpenModalEdit(false);
        setBasicEditValues({
          first_name: "",
          last_name: "",
          address: "",
          city: "",
          state: "",
          email: "",
          phone: "",
          zip_code: "",
          country: "ca",
          dateOfBirth: null,
        });
      } else {
        Alert.openNotification(
          response?.detail
            ? response.detail[0]
            : response?.address
              ? "Address: " + response.address[0]
              : response?.business_name
                ? "Business Name: " + response.business_name[0]
                : response?.city
                  ? "City: " + response.city[0]
                  : response?.contact_email
                    ? "Contact Email: " + response.contact_email[0]
                    : response?.contact_first_name
                      ? "Contact First Name: " + response.contact_first_name[0]
                      : response?.contact_last_name
                        ? "Contact Last Name: " + response.contact_last_name[0]
                        : response?.contact_person
                          ? "Contact Person: " + response.contact_person[0]
                          : response?.contact_phone
                            ? "Contact Phone: " + response.contact_phone[0]
                            : response?.email
                              ? "Email: " + response.email[0]
                              : response?.phone
                                ? "Phone: " + response.phone[0]
                                : response?.state
                                  ? "State: " + response.state[0]
                                  : "Error",

          "error"
        );
      }
    } catch (e) {
      message.error("SERVER ERROR - 500");
      console.log(e);
    }

    setLoadingCreate(false);
  };
  const [fieldErrors, setFieldErrors] = useState({
    business_name: "",
    address: "",
    city: "",
    state: "",
    email: "",
    phone: "",
    contact_person: {
      first_name: "",
      last_name: "",
      phone: "",
      email: "",
    },
  });
  // functions
  const handleCreateMember = async () => {
    setLoadingCreate(true);
    // Clear previous errors
    setFieldErrors({
      business_name: "",
      address: "",
      city: "",
      state: "",
      email: "",
      phone: "",
      contact_person: {
        first_name: "",
        last_name: "",
        phone: "",
        email: "",
      },
    });

    if (newMember.phone && newMember.phone.length != 10) {
      const errors = {
        phone: "Enter 10 char!",
      };

      setFieldErrors(errors);
    } else {
      var payload = {
        business_name: newMember.business_name,
        address: newMember.address,
        city: newMember.city,
        state: newMember.state,
        email: newMember.email,
        phone: newMember.phone,
        zip_code: newMember.zip_code,
        office: localStorage.getItem("selectedOffice"),
        notify_member: position == "invite" ? true : false,
        contact_person: {
          first_name: newMember.contact_person.first_name,
          last_name: newMember.contact_person.last_name,
          email: newMember.contact_person.email,
          phone: newMember.contact_person.phone,
        },
      };
      console.log(newMember);
      try {
        const response = await Controller.createNewMemberBusiness(payload);
        if (response.status < 250) {
          Alert.openNotification(
            response.message ? response.message : "Successful",
            "success"
          );
          props.getMemberData();
          setVisibleCreateMemberModal(false);
          setNewMember({
            first_name: "",
            last_name: "",
            address: "",
            city: "",
            state: "",
            email: "",
            phone: "",
            zip_code: "",
            country: "ca",
            dateOfBirth: null,
            contact_person: {
              first_name: "",
              last_name: "",
              phone: "",
              email: "",
            },
          });
        } else {
          console.log(response);
          Alert.openNotification(
            response.json.detail
              ? response.json.detail[0]
              : response.json.first_name
                ? "first_name: " + response.json.first_name[0]
                : response.json["email or phone"]
                  ? "email or phone: " + response.json["email or phone"][0]
                  : response.json.last_name
                    ? "last_name: " + response.json.last_name[0]
                    : response.json.address
                      ? "address: " + response.json.address[0]
                      : response.json.city
                        ? "city: " + response.json.city[0]
                        : response.json.state
                          ? "state: " + response.json.state[0]
                          : response.json.email
                            ? "email: " + response.json.email[0]
                            : response.json.phone
                              ? "phone: " + response.json.phone[0]
                              : response.json.postalCode
                                ? "postalCode: " + response.json.postalCode[0]
                                : response.json.address1
                                  ? "address1: " + response.json.address1[0]
                                  : response.json.fullname
                                    ? "fullname: " + response.json.fullname[0]
                                    : JSON.stringify(response.json),
            "error"
          );
        }
      } catch (error) {
        console.log(error);
      }
    }

    setLoadingCreate(false);
  };

  const handleOpenDatePicker = (e) => {
    setOpenDatePicker(e);
  };

  const handleCloseAddMember = () => {
    setNewMember({
      first_name: "",
      last_name: "",
      address: "",
      city: "",
      state: "",
      email: "",
      phone: "",
      zip_code: "",
      country: "ca",
      dateOfBirth: null,
      contact_person: {
        first_name: "",
        last_name: "",
        phone: "",
        email: "",
      },
    });
    setVisibleCreateMemberModal(false);
  };

  return (
    <>
      <Flex
        direction="column"
        w="100%"
        overflowX={{ sm: "scroll", lg: "hidden" }}
      >
        <Flex
          align={{ sm: "flex-start", lg: "center" }}
          justify="space-between"
          w="100%"
          px="22px"
          pb="20px"
          mb="10px"
          boxShadow="0px 40px 58px -20px rgba(112, 144, 176, 0.26)"
        >
          <Text color={textColor} fontSize="xl" fontWeight="600">
            Business Members
          </Text>
          <Button
            ms="auto"
            align="center"
            justifyContent="center"
            bg={bgButton}
            _hover={bgHover}
            _focus={bgFocus}
            _active={bgFocus}
            w="37px"
            h="37px"
            onClick={() => {
              setVisibleCreateMemberModal(true);
            }}
            lineHeight="100%"
            borderRadius="10px"
          >
            <Icon as={FaPlus} color={iconColor} w="24px" h="24px" />
          </Button>
        </Flex>

        <Table {...getTableProps()} variant="simple" color="gray.500">
          <Thead>
            {headerGroups.map((headerGroup, index) => (
              <Tr {...headerGroup.getHeaderGroupProps()} key={index}>
                {headerGroup.headers.map((column, index) => (
                  <Th
                    {...column.getHeaderProps(column.getSortByToggleProps())}
                    pe="10px"
                    key={index}
                    borderColor="transparent"
                  >
                    <Flex
                      justify="space-between"
                      align="center"
                      fontSize={{ sm: "10px", lg: "12px" }}
                      color="gray.400"
                    >
                      {column.render("Header")}
                    </Flex>
                  </Th>
                ))}
              </Tr>
            ))}
          </Thead>

          <Tbody {...getTableBodyProps()}>
            {page.map((row, index) => {
              prepareRow(row);
              return (
                <Tr {...row.getRowProps()} key={index}>
                  {row.cells.map((cell, index) => {
                    let data = "";
                    if (cell.column.Header === "Name") {
                      data = (
                        <Flex align="center">
                          <Text
                            fontSize="sm"
                            onClick={() => {
                              console.log(cell);
                            }}
                            fontWeight="600"
                          >
                            {cell.row.original.business_name}
                          </Text>
                        </Flex>
                      );
                    } else if (cell.column.Header === "Action") {
                      data = (
                        <Row>
                          <Text
                            color={"green"}
                            fontSize="sm"
                            style={{ cursor: "pointer" }}
                            fontWeight="500"
                            onClick={() => {
                              console.log(cell.row.original);
                              setBasicEditValues({
                                ...cell.row.original,
                                contact_first_name:
                                  cell.row.original?.contact_person?.first_name,
                                contact_last_name:
                                  cell.row.original?.contact_person?.last_name,
                                contact_phone:
                                  cell.row.original?.contact_person?.phone,
                                contact_email:
                                  cell.row.original?.contact_person?.email,
                              });
                              setOpenModalEdit(true);
                            }}
                          >
                            Edit
                          </Text>
                          <Divider type="vertical" />
                          <Text
                            color={"red"}
                            fontSize="sm"
                            style={{ cursor: "pointer" }}
                            fontWeight="500"
                          >
                            <Popconfirm
                              title="Delete the task"
                              description="Are you sure to delete this business member?"
                              onConfirm={() => {
                                setLoading(true);
                                handleDeleteMember(
                                  cell.row.original.id
                                ).finally(() => setLoading(false));
                              }}
                              okButtonProps={{
                                loading: loading,
                              }}
                              okText="Yes"
                              cancelText="No"
                            >
                              <div>Delete</div>
                            </Popconfirm>
                          </Text>
                        </Row>
                      );
                    } else if (cell.column.Header === "Contact Person") {
                      data = (
                        <Row>
                          <Text
                            fontSize="sm"
                            style={{ cursor: "pointer" }}
                            fontWeight="600"
                            onClick={() => {
                              if (cell.row.original?.contact_person) {
                                console.log(cell.row.original);
                                setSelectedContactPerson(cell.row.original);
                                setOpenModalContactPerson(true);
                              }
                            }}
                          >
                            {cell.row.original?.contact_person?.first_name
                              ? cell.row.original?.contact_person?.first_name +
                              " " +
                              cell.row.original?.contact_person?.last_name
                              : "-"}
                          </Text>
                        </Row>
                      );
                    } else {
                      data = (
                        <Flex align="center">
                          <Text
                            fontSize="sm"
                            onClick={() => {
                              console.log(cell);
                            }}
                            fontWeight="600"
                          >
                            {cell.row.original[cell.column.Header]}
                          </Text>
                        </Flex>
                      );
                    }
                    return (
                      <Td
                        {...cell.getCellProps()}
                        key={index}
                        fontSize={{ sm: "14px" }}
                        minW={{ sm: "150px", md: "200px", lg: "auto" }}
                        borderColor="transparent"
                      >
                        {data}
                      </Td>
                    );
                  })}
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      </Flex>

      <Modal
        title={
          <Title level={4} style={{ margin: 0 }}>
            Contact Information
          </Title>
        }
        open={openModalContactPerson}
        footer={null}
        onCancel={handleCloseModalContactPerson}
        width={600}
        style={{
          top: 20,
          marginBottom: openDatePicker ? "220px" : "",
        }}
      >
        <div style={{ display: "grid", gap: "16px", marginTop: "20px" }}>
          <Row gutter={16}>
            <Col span={8}>
              <Text strong>
                <UserOutlined style={{ marginRight: 8 }} />
                First Name
              </Text>
            </Col>
            <Col span={16}>
              <Text style={{ fontSize: "16px" }}>
                {selectedContactPerson?.contact_person?.first_name || "N/A"}
              </Text>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Text strong>
                <UserOutlined style={{ marginRight: 8 }} />
                Last Name
              </Text>
            </Col>
            <Col span={16}>
              <Text style={{ fontSize: "16px" }}>
                {selectedContactPerson?.contact_person?.last_name || "N/A"}
              </Text>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Text strong>
                <MailOutlined style={{ marginRight: 8 }} />
                Email
              </Text>
            </Col>
            <Col span={16}>
              <Text style={{ fontSize: "16px" }}>
                {selectedContactPerson?.contact_person?.email || "N/A"}
              </Text>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Text strong>
                <PhoneOutlined style={{ marginRight: 8 }} />
                Phone
              </Text>
            </Col>
            <Col span={16}>
              <Text style={{ fontSize: "16px" }}>
                {selectedContactPerson?.contact_person?.phone || "N/A"}
              </Text>
            </Col>
          </Row>
        </div>
      </Modal>
      <Modal
        title="Create Business Member"
        open={visibleCreateMemberModal}
        footer={null}
        onCancel={handleCloseAddMember}
        width={600} // Increased width to accommodate more fields
        style={{
          top: 20,
          marginBottom: openDatePicker ? "220px" : "",
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreateMember();
          }}
        >
          {/* Business Information Section */}
          <div className="custom-divider">
            <span style={{ fontSize: "16px", color: "rgba(0,0,0,0.68)" }}>
              Business Information
            </span>
            <div className="line"></div>
          </div>

          <Row gutter={[25]}>
            <Col span={24}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Business Name</label>
              <Input
                className="inputs"
                onChange={handleChange}
                type="text"
                name="business_name"
                placeholder="Example Business"
                value={newMember.business_name}
                status={fieldErrors.business_name ? "error" : ""}
              />
              {fieldErrors.business_name && (
                <div style={{ color: "red", marginTop: "5px" }}>
                  {fieldErrors.business_name}
                </div>
              )}
            </Col>
          </Row>

          <Row gutter={[25]}>

            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Business Email</label>
              <Input
                className="inputs"
                onChange={handleChange}
                type="email"
                name="email"
                placeholder="business@example.com"
                value={newMember.email}
                status={fieldErrors.email ? "error" : ""}
              />
              {fieldErrors.email && (
                <div style={{ color: "red", marginTop: "5px" }}>
                  {fieldErrors.email}
                </div>
              )}
            </Col>

            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Business Phone</label>
              <Input
                className="inputs"
                onChange={handleChange}
                type="text"
                name="phone"
                placeholder="1234567890"
                value={newMember.phone}
                status={fieldErrors.phone ? "error" : ""}
              />
              {fieldErrors.phone && (
                <div style={{ color: "red", marginTop: "5px" }}>
                  {fieldErrors.phone}
                </div>
              )}
            </Col>


          </Row>
          <Row gutter={[25]}>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel">Address</label>
              <Input
                style={{ width: "100%" }}
                className="inputs"
                onChange={handleChange}
                type="text"
                name="address"
                placeholder="123 Example Street"
                value={newMember.address}
                status={fieldErrors.address ? "error" : ""}
              />
              {fieldErrors.address && (
                <div style={{ color: "red", marginTop: "5px" }}>
                  {fieldErrors.address}
                </div>
              )}
            </Col>

            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel">City</label>
              <Input
                className="inputs"
                onChange={handleChange}
                type="text"
                name="city"
                placeholder="Example City"
                value={newMember.city}
                status={fieldErrors.city ? "error" : ""}
              />
              {fieldErrors.city && (
                <div style={{ color: "red", marginTop: "5px" }}>
                  {fieldErrors.city}
                </div>
              )}
            </Col>
          </Row>

          <Row gutter={[25]}>

            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel">State</label>
              <Input
                className="inputs"
                onChange={handleChange}
                type="text"
                name="state"
                placeholder="Example State"
                value={newMember.state}
                status={fieldErrors.state ? "error" : ""}
              />
              {fieldErrors.state && (
                <div style={{ color: "red", marginTop: "5px" }}>
                  {fieldErrors.state}
                </div>
              )}
            </Col>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel">Zip Code</label>
              <Input
                className="inputs"
                onChange={handleChange}
                type="text"
                name="zip_code"
                placeholder="A1A1A1"
                value={newMember.zip_code}
                status={fieldErrors.zip_code ? "error" : ""}
              />
              {fieldErrors.zip_code && (
                <div style={{ color: "red", marginTop: "5px" }}>
                  {fieldErrors.zip_code}
                </div>
              )}
            </Col>
          </Row>

          <Row gutter={[25]}>

          </Row>

          {/* Contact Person Section */}
          <div className="custom-divider">
            <span style={{ fontSize: "16px", color: "rgba(0,0,0,0.68)" }}>
              Contact Person
            </span>
            <div className="line"></div>
          </div>

          <Row gutter={[25]}>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> First Name</label>
              <Input
                className="inputs"
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: "contact_person.first_name",
                      value: e.target.value,
                    },
                  })
                }
                type="text"
                placeholder="John"
                value={newMember.contact_person?.first_name || ""}
                status={fieldErrors.contact_person?.first_name ? "error" : ""}
              />
              {fieldErrors.contact_person?.first_name && (
                <div style={{ color: "red", marginTop: "5px" }}>
                  {fieldErrors.contact_person.first_name}
                </div>
              )}
            </Col>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Last Name</label>
              <Input
                className="inputs"
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: "contact_person.last_name",
                      value: e.target.value,
                    },
                  })
                }
                type="text"
                placeholder="Doe"
                value={newMember.contact_person?.last_name || ""}
                status={fieldErrors.contact_person?.last_name ? "error" : ""}
              />
              {fieldErrors.contact_person?.last_name && (
                <div style={{ color: "red", marginTop: "5px" }}>
                  {fieldErrors.contact_person.last_name}
                </div>
              )}
            </Col>
          </Row>

          <Row gutter={[25]}>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Contact Phone</label>
              <Input
                className="inputs"
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: "contact_person.phone",
                      value: e.target.value,
                    },
                  })
                }
                type="text"
                placeholder="0987654321"
                value={newMember.contact_person?.phone || ""}
                status={fieldErrors.contact_person?.phone ? "error" : ""}
              />
              {fieldErrors.contact_person?.phone && (
                <div style={{ color: "red", marginTop: "5px" }}>
                  {fieldErrors.contact_person.phone}
                </div>
              )}
            </Col>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Contact Email</label>
              <Input
                className="inputs"
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: "contact_person.email",
                      value: e.target.value,
                    },
                  })
                }
                type="email"
                placeholder="person@example.com"
                value={newMember.contact_person?.email || ""}
                status={fieldErrors.contact_person?.email ? "error" : ""}
              />
              {fieldErrors.contact_person?.email && (
                <div style={{ color: "red", marginTop: "5px" }}>
                  {fieldErrors.contact_person.email}
                </div>
              )}
            </Col>
          </Row>

          <Row
            style={{ width: "100%", marginBottom: "10px", marginTop: "8px" }}
          >
            <Checkbox
              checked={position == "add" ? false : true}
              onChange={(e) => setPosition(e.target.checked ? "invite" : "add")}
            >
              Notify member to review information
            </Checkbox>
          </Row>

          <div
            className="btnBox"
            style={{
              display: "flex",
              justifyContent: "end",
              marginTop: "15px",
            }}
          >
            <AntdButton
              onClick={handleCloseAddMember}
              className="white-btn create-payment-request-btn"
            >
              Close
            </AntdButton>
            <AntdButton
              htmlType="submit"
              type="primary"
              loading={loadingCreate}
              className="login-btn create-payment-request-btn"
              style={{ marginLeft: "5px", minWidth: "120px" }}
            >
              {loadingCreate ? "Creating..." : "Create"}
            </AntdButton>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        title={`Edit Business Member`}
        open={openModalEdit}
        footer={null}
        onCancel={handleCloseEditMember}
        width={600} // Increased width for better layout
        style={{
          top: 20,
          marginBottom: openDatePicker ? "220px" : "",
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleEditMember();
          }}
        >
          {/* Business Information Section */}
          <div className="custom-divider">
            <span style={{ fontSize: "16px", color: "rgba(0,0,0,0.68)" }}>
              Business Information
            </span>
            <div className="line"></div>
          </div>
          <Row gutter={[25]}>
            <Col span={24}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Business Name</label>
              <Input
                className="inputs"
                onChange={handleChangeEdit}
                type="text"
                name="business_name"
                placeholder="Example Business"
                value={basicEditValues.business_name}
              />
            </Col>
          </Row>



          <Row gutter={[25]}>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Business Email</label>
              <Input
                className="inputs"
                onChange={handleChangeEdit}
                type="email"
                name="email"
                placeholder="business@example.com"
                value={basicEditValues.email}
              />
            </Col>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Business Phone</label>
              <Input
                className="inputs"
                onChange={handleChangeEdit}
                type="tel"
                name="phone"
                placeholder="1234567890"
                value={basicEditValues.phone}
              />
            </Col>
          </Row>

          <Row gutter={[25]}>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel">Address</label>
              <Input
                className="inputs"
                onChange={handleChangeEdit}
                type="text"
                name="address"
                placeholder="123 Example Street"
                value={basicEditValues.address}
              />
            </Col>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel">City</label>
              <Input
                className="inputs"
                onChange={handleChangeEdit}
                type="text"
                name="city"
                placeholder="Example City"
                value={basicEditValues.city}
              />
            </Col>
          </Row>

          <Row gutter={[25]}>

            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel">State</label>
              <Input
                className="inputs"
                onChange={handleChangeEdit}
                type="text"
                name="state"
                placeholder="Example State"
                value={basicEditValues.state}
              />
            </Col>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel">Zip Code</label>
              <Input
                className="inputs"
                onChange={handleChange}
                type="text"
                name="zip_code"
                placeholder="A1A1A1"
                value={basicEditValues.zip_code}

              />
            </Col>
          </Row>


          {/* Contact Person Section */}
          <div className="custom-divider">
            <span style={{ fontSize: "16px", color: "rgba(0,0,0,0.68)" }}>
              Contact Person
            </span>
            <div className="line"></div>
          </div>
          <Row gutter={[25]}>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> First Name</label>
              <Input
                className="inputs"
                onChange={handleChangeEdit}
                type="text"
                name="contact_first_name"
                placeholder="John"
                value={basicEditValues.contact_first_name}
              />
            </Col>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Last Name</label>
              <Input
                className="inputs"
                onChange={handleChangeEdit}
                type="text"
                name="contact_last_name"
                placeholder="Doe"
                value={basicEditValues.contact_last_name}
              />
            </Col>
          </Row>

          <Row gutter={[25]}>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Contact Phone</label>
              <Input
                className="inputs"
                onChange={handleChangeEdit}
                type="tel"
                name="contact_phone"
                placeholder="0987654321"
                value={basicEditValues.contact_phone}
              />
            </Col>
            <Col span={windowDimensions.width < 450 ? 24 : 12}>
              <label className="formLabel"><span style={{ color: 'red', marginRight: '4px' }}>*</span> Contact Email</label>
              <Input
                className="inputs"
                onChange={handleChangeEdit}
                type="email"
                name="contact_email"
                placeholder="person@example.com"
                value={basicEditValues.contact_email}
              />
            </Col>
          </Row>

          <div
            className="btnBox"
            style={{
              display: "flex",
              justifyContent: "end",
              marginTop: "15px",
            }}
          >
            <AntdButton
              onClick={handleCloseEditMember}
              className="white-btn create-payment-request-btn"
            >
              Close
            </AntdButton>
            <AntdButton
              htmlType="submit"
              type="primary"
              loading={loadingCreate}
              className="login-btn create-payment-request-btn"
              style={{ marginLeft: "5px", minWidth: "120px" }}
            >
              {loadingCreate ? "Editing..." : "Edit"}
            </AntdButton>
          </div>
        </form>
      </Modal>
    </>
  );
}

export default MemberTable;
