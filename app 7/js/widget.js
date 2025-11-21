/**
 * @see https://help.zwidgets.com/help/latest/ZOHO.CRM.API.html
 */
ZOHO.embeddedApp.on("NotifyAndWait", function (Flayout) {
    console.log('Initialized Start!');

    var self = this;
    self.DealsXCars = {};
    self.LeadsXCars = {};
    self.Lead = {};
    self.Total_Cost_and_Bills = 0.00;
    self.Final_Cost = [];
    self.Paintings = [];
    self.Unique = [];
    self.Wheels_And_Tires = [];
    self.Diagnosis = [];
    self.Services = [];
    self.Vendors = [];
    self.row_type = "";
    self.ids = "";
    self.Module = Flayout.data.Module;
    self.id = Flayout.data.Record_id;
    self.Match = Flayout.data.Match;
    self.Vendor = Flayout.data.Vendor;
    self.trigger = "";


    if(Flayout.data.Module_For_Subform != "Repairs")
    {
        $("#add-row-widget-button").hide();
        $(".add-article-row-widget-button").remove();
        $("#add-service-row-widget-button").hide();
    }
    if(Flayout.data.Module_For_Subform === "Painting_Articles")
    {
        $(".headerCostCategory").remove();
        $(".add-article-row-widget-button").remove();
    }
    if(Flayout.data.Module_For_Subform !== "Painting_Articles")
    {
        $("#add-unique-service-row-widget-button").remove();
    }


    if(Flayout.data.Module_For_Subform === "Deal_A_prices" || Flayout.data.Module_For_Subform === "Article_Prices")
    {
        $(".headerCostCategory").remove();
        $("#add-row-widget-button").hide();
        $("#add-service-row-widget-button").hide();
    }
    if(Flayout.data.Module_For_Subform !== "Deal_A_prices" && Flayout.data.Module_For_Subform !== "Article_Prices")
    {
        $(".headerNeedAssembly").remove();
        $("#add-article-row-widget-button-wt1").hide();
    }



    if(self.Module == "LeadsXCars")
    {
        $(".headerOffer").remove();

        var style = document.createElement('style');
        document.head.appendChild(style);
        style.textContent = ".swal2-popup { position: absolute; right: 58%; top: -44%; }";

        ZOHO.CRM.API.getRecord({
            Entity: Flayout.data.Module, approved: "both", RecordID:Flayout.data.Record_id
        })
            .then(function(LeadsXCars){
                self.LeadsXCars = LeadsXCars;

                ZOHO.CRM.API.getRecord({
                    Entity: "Leads", approved: "both", RecordID:LeadsXCars.data[0].Lead.id
                })
                    .then(function(Lead){
                        self.Lead = Lead;

                        ZOHO.CRM.API.getAllRecords({Entity:"Workshop_Services",sort_order:"asc",per_page:200,page:1})
                            .then(function(WSList){
                                self.Services = WSList;
                                ZOHO.CRM.META.getFields({"Entity":"Repairs"})
                                    .then(function(Fields){
                                        self.fields = Fields.fields;

                                        var error = false;
                                        if(Flayout.data.Module_For_Subform == "Repairs")
                                        {
                                            ZOHO.CRM.API.getRelatedRecords({Entity:"Cars",RecordID:LeadsXCars.data[0].Car.id,RelatedList:"Diagnosis",page:1,per_page:200})
                                                .then(function(List){
                                                    if(!error)
                                                    {
                                                        if(List.data !== undefined)
                                                        {
                                                            self.Diagnosis = List;
                                                            List.data.forEach(function(Record) {
                                                                if(Record.Layout.id == "530665000012952083")//Filter By Diagnosis Layout
                                                                {
                                                                    if(Record.Necessary_to_do_it_Record_Basis == "No")//Filter By Active
                                                                    {
                                                                        if(Record.Work === null)//Filter By Empty Work Lookup
                                                                        {
                                                                            var unique = true;
                                                                            self.LeadsXCars.data[0].Workshop_Prices.forEach(function(Workshop){
                                                                                if(Workshop.URL !== null)
                                                                                {
                                                                                    if(Workshop.URL.includes(Record.id))
                                                                                    {
                                                                                        unique = false;
                                                                                    }
                                                                                }
                                                                            });
                                                                            if(unique)//Filter By Unique
                                                                            {
                                                                                Table.renderTableColumns(Record,"Workshop");
                                                                            }
                                                                        }
                                                                    }
                                                                }
                                                            });
                                                        }
                                                    }
                                                    Table.initializeAddRowButton();
                                                    Table.initializePopupAddRowButton();
                                                    Table.initializeAddServiceRowButton(WSList,"Service");
                                                    Table.initializeApplyButton(Flayout.id, LeadsXCars.data[0].Car.id);
                                                    Table.initializeCloseButton(Flayout.id);
                                                });
                                        }
                                        if(Flayout.data.Module_For_Subform === "Article_Prices")
                                        {
                                            ZOHO.CRM.API.getRelatedRecords({Entity:"Cars",RecordID:LeadsXCars.data[0].Car.id,RelatedList:"Artikel_Dienstleistungen64"})
                                                .then(function(List){
                                                    if(List.data === undefined)
                                                    {
                                                        var List = {
                                                            'data': []
                                                        };
                                                    }


                                                    var WTIDS = [];
                                                    List.data.forEach(function(Record) {
                                                        WTIDS.push(Record.Wheels_and_Tires.id);
                                                    });
                                                    var UNIDS = [];
                                                    self.LeadsXCars.data[0].Article_Prices.forEach(function(Record) {
                                                        UNIDS.push(Record.Record_Name.id);
                                                    });



                                                    ZOHO.CRM.API.searchRecord({Entity:"Articles",Type:"criteria",Query:"((Step:equals:Wheel & Tire available)or(Step:equals:Part Bought))"})
                                                        .then(function(List){
                                                            console.log(List);
                                                            if(!error)
                                                            {
                                                                if(List.data !== undefined)
                                                                {
                                                                    self.Wheels_And_Tires = List;
                                                                    List.data.forEach(function(Record) {
                                                                        if(Record.Step !== "Part placed in the car")//Filter By Step
                                                                        {
                                                                            if(WTIDS.includes(Record.id) === true)//Filter By Related to Car Articles
                                                                            {
                                                                                if(UNIDS.includes(Record.id) === false)//Filter By Unique
                                                                                {
                                                                                    if(Record.Car_X_Deal === null)//Filter By CXD Lookup
                                                                                    {
                                                                                        Table.renderTableColumns(Record,"Wheels_And_Tires");
                                                                                    }
                                                                                }
                                                                            }
                                                                        }
                                                                    });
                                                                }
                                                            }
                                                            Table.initializeAddRowButton();
                                                            Table.initializePopupAddRowButtonWT();
                                                            Table.initializeApplyButton(Flayout.id, LeadsXCars.data[0].Car.id);
                                                            Table.initializeCloseButton(Flayout.id);
                                                        });

                                                });

                                        }
                                        else if(Flayout.data.Module_For_Subform !== "Article_Prices" && Flayout.data.Module_For_Subform !== "Repairs")
                                        {
                                            ZOHO.CRM.API.getAllRecords({Entity:Flayout.data.Module_For_Subform,sort_order:"asc",per_page:200,page:1})
                                                .then(function(List){
                                                    if(!error)
                                                    {
                                                        self.Paintings = List;
                                                        if(List.data !== undefined)
                                                        {
                                                            List.data.forEach(function(Record) {
                                                                Table.renderTableColumns(Record,"Painting");
                                                            });
                                                        }
                                                    }
                                                    Table.initializeAddUniqueServiceRowButton();
                                                    Table.initializeApplyButton(Flayout.id, LeadsXCars.data[0].Car.id);
                                                    Table.initializeCloseButton(Flayout.id);
                                                });
                                        }

                                    });
                            });
                });

            });
    }

    if(self.Module == "DealsXCars")
    {
        $(".headerOffer").remove();

        var style = document.createElement('style');
        document.head.appendChild(style);
        style.textContent = ".swal2-popup { position: absolute; right: 58%; top: -44%; }";

        ZOHO.CRM.API.getRecord({
            Entity: Flayout.data.Module, approved: "both", RecordID:Flayout.data.Record_id
        })
            .then(function(DealsXCars){
                self.DealsXCars = DealsXCars;
                        ZOHO.CRM.API.getAllRecords({Entity:"Workshop_Services",sort_order:"asc",per_page:200,page:1})
                            .then(function(WSList){
                                self.Services = WSList;
                                ZOHO.CRM.META.getFields({"Entity":"Repairs"})
                                    .then(function(Fields){
                                        self.fields = Fields.fields;

                                        var error = false;
                                        if(Flayout.data.Module_For_Subform === "Repairs")
                                        {
                                            ZOHO.CRM.API.getRelatedRecords({Entity:"Cars",RecordID:DealsXCars.data[0].Car.id,RelatedList:"Diagnosis",page:1,per_page:200})
                                                .then(function(List){
                                                    if(!error)
                                                    {
                                                        if(List.data !== undefined)
                                                        {
                                                            self.Diagnosis = List;
                                                            List.data.forEach(function(Record) {
                                                                if(Record.Layout.id === "530665000012952083")//Filter By Diagnosis Layout
                                                                {
                                                                    if(Record.Necessary_to_do_it_Record_Basis === "No")//Filter By Active
                                                                    {
                                                                        if(Record.Work === null)//Filter By Empty Work Lookup
                                                                        {
                                                                            var unique = true;
                                                                            self.DealsXCars.data[0].Deal_WO_prices.forEach(function(Workshop){
                                                                                if(Workshop.URL !== null)
                                                                                {
                                                                                    if(Workshop.URL.includes(Record.id))
                                                                                    {
                                                                                        unique = false;
                                                                                    }
                                                                                }
                                                                            });
                                                                            if(unique)//Filter By Unique
                                                                            {
                                                                                Table.renderTableColumns(Record,"Workshop");
                                                                            }
                                                                        }
                                                                    }
                                                                }
                                                            });
                                                        }
                                                    }
                                                    Table.initializeAddRowButton();
                                                    Table.initializePopupAddRowButton();
                                                    Table.initializeAddServiceRowButton(WSList,"Service");
                                                    Table.initializeApplyButton(Flayout.id, DealsXCars.data[0].Car.id);
                                                    Table.initializeCloseButton(Flayout.id);
                                                });
                                        }
                                        if(Flayout.data.Module_For_Subform === "Deal_A_prices")
                                        {
                                            ZOHO.CRM.API.getRelatedRecords({Entity:"Cars",RecordID:DealsXCars.data[0].Car.id,RelatedList:"Artikel_Dienstleistungen64"})
                                                .then(function(List){
                                                    if(List.data === undefined)
                                                    {
                                                        var List = {
                                                            'data': []
                                                        };
                                                    }


                                                    var WTIDS = [];
                                                    List.data.forEach(function(Record) {
                                                        WTIDS.push(Record.Wheels_and_Tires.id);
                                                    });
                                                    var UNIDS = [];
                                                    self.DealsXCars.data[0].Deal_A_prices.forEach(function(Record) {
                                                        UNIDS.push(Record.Record_Name.id);
                                                    });



                                                    ZOHO.CRM.API.searchRecord({Entity:"Articles",Type:"criteria",Query:"((Step:equals:Wheel & Tire available)or(Step:equals:Part Bought))"})
                                                        .then(function(List){
                                                            console.log(List);
                                                            if(!error)
                                                            {
                                                                if(List.data !== undefined)
                                                                {
                                                                    self.Wheels_And_Tires = List;
                                                                    List.data.forEach(function(Record) {
                                                                        if(Record.Step !== "Part placed in the car")//Filter By Step
                                                                        {
                                                                            if(WTIDS.includes(Record.id) === true)//Filter By Related to Car Articles
                                                                            {
                                                                                if(UNIDS.includes(Record.id) === false)//Filter By Unique
                                                                                {
                                                                                    if(Record.Car_X_Deal === null)//Filter By CXD Lookup
                                                                                    {
                                                                                        Table.renderTableColumns(Record,"Wheels_And_Tires");
                                                                                    }
                                                                                }
                                                                            }
                                                                        }
                                                                    });
                                                                }
                                                            }
                                                            Table.initializeAddRowButton();
                                                            Table.initializePopupAddRowButtonWT();
                                                            Table.initializeApplyButton(Flayout.id, DealsXCars.data[0].Car.id);
                                                            Table.initializeCloseButton(Flayout.id);
                                                        });

                                                });

                                        }
                                        else if(Flayout.data.Module_For_Subform !== "Deal_A_prices" && Flayout.data.Module_For_Subform !== "Repairs")
                                        {
                                            ZOHO.CRM.API.getAllRecords({Entity:Flayout.data.Module_For_Subform,sort_order:"asc",per_page:200,page:1})
                                                .then(function(List){
                                                    if(!error)
                                                    {
                                                        self.Paintings = List;
                                                        if(List.data !== undefined)
                                                        {
                                                            List.data.forEach(function(Record) {
                                                                Table.renderTableColumns(Record,"Painting");
                                                            });
                                                        }
                                                    }
                                                    Table.initializeAddUniqueServiceRowButton();
                                                    Table.initializeApplyButton(Flayout.id, DealsXCars.data[0].Car.id);
                                                    Table.initializeCloseButton(Flayout.id);
                                            });
                                        }

                                    });
                            });
            });
    }

    if(self.Module == "Repairs")
    {
        var style = document.createElement('style');
        document.head.appendChild(style);
        style.textContent = ".swal2-popup { position: absolute; right: 58%; top: -44%; }";

        $("#apply-widget-button").hide();
        $("#close-widget-button").hide();
        $("#update-widget-button").show();
        $(".header1").remove();
        $(".headerRecord").remove();
        $(".headerCostCategory").remove();
        $(".headerQty").remove();
        $(".headerNetPrice").remove();
        $(".headerNetPriceTotal").remove();
        $(".headerNetDiscount").remove();
        $(".headerSalesTaxDiscount").remove();
        $(".headerSalesTaxinPercentDiscount").remove();
        $(".headerSalesTaxinPercent").remove();
        $(".headerGrossDiscount").remove();
        $(".headerSalesTaxAmount").remove();
        $(".headerGrossPrice").remove();
        $(".headerExpectedCost").remove();
        $(".headerExpectedCostTotal").remove();
        $(".headerExpectedMargin").remove();
        $(".headerCostTotal").remove();
        $(".headerContributionMargin").remove();
        $(".headerOffer").remove();


        Table.renderTableColumns(Flayout.data,"Repairs");
        Table.initializeUpdateCostButton();
        Table.initializeCloseButton(Flayout.id);
    }

    if(self.Module == "Painting")
    {
        var style = document.createElement('style');
        document.head.appendChild(style);
        style.textContent = ".swal2-popup { position: absolute; top: -35%; }";


        self.trigger = "Painting Module";
        $(".headerQty").remove();
        $(".headerCostTotal").remove();
        $(".headerCost").remove();
        $(".headerNetPrice").remove();
        $(".headerCostCategory").remove();
        $(".headerNetPriceTotal").remove();
        $(".headerNetDiscount").remove();
        $(".headerSalesTaxDiscount").remove();
        $(".headerSalesTaxinPercentDiscount").remove();
        $(".headerSalesTaxinPercent").remove();
        $(".headerGrossDiscount").remove();
        $(".headerSalesTaxAmount").remove();
        $(".headerGrossPrice").remove();
        $(".headerExpectedCostTotal").remove();
        $(".headerExpectedMargin").remove();
        $(".headerContributionMargin").remove();

        if(self.Match)
        {
            $(".headerExpectedCost").remove();
        }
        if(!self.Match)
        {
            $(".headerNetCost").remove();
        }




        ZOHO.CRM.API.getRecord({
            Entity: Flayout.data.Module, approved: "both", RecordID:Flayout.data.Record_id
        }).then(function(Painting){


            self.Final_Cost = Painting.data[0].Final_Cost;
            self.Total_Cost_and_Bills = Painting.data[0].Total_Cost_and_Bills;

            ZOHO.CRM.API.getAllRecords({Entity:"Vendors",sort_order:"desc",per_page:200,page:1}).then(function(Vendors){
                self.Vendors = Vendors;


                self.Final_Cost.forEach(function(Record) {
                    Table.renderTableColumns(Record,"Painting2");
                });
                if(self.Vendor === true)
                {
                    Table.renderTableColumns({},"Vendors");
                }
                if(self.Match === true)
                {
                    Table.renderTableColumns({},"Match Total Net Cost");
                }
                if(self.Match === true)
                {
                    Table.renderTableColumns({},"Match Total Cost and Bills");
                }


                Table.initializeApplyButton(Flayout.id,"");
                Table.initializeCloseButton(Flayout.id);
            });


        });

    }
    if(self.Module != "Painting")
    {
        $(".headerNetCost").remove();
    }


});
ZOHO.embeddedApp.init();



Table = {
    renderTableColumns: function(Entity,Type) {//exist diagnosis
        const wrapper = document.getElementById("table-body");
        const column = document.createElement("tr");
        const uuid = Table.uuid();
        column.classList.add(uuid);

            if(Type !== "Painting2" && Type !== "Vendors")
            {
                column.innerHTML = "" +
                    "<td style=\"width: 26px;\"><input type='checkbox' id='"+Entity.id +"' data-item='" + Entity.id + "' data-type='"+Type+"' data-new_item='' data-uuid='"+uuid+"'  class=\"form-check-input item \" onchange=\"Table.fillTableColumn(this,'"+uuid+"')\"></td>";
            }
            if(Type === "Workshop")
            {
                if(Entity.Gesch_tzte_Gesamtkosten === null || Entity.Gesch_tzte_Gesamtkosten === undefined)
                {
                    Entity.Gesch_tzte_Gesamtkosten = ""
                }else{
                    Entity.Gesch_tzte_Gesamtkosten = (Entity.Gesch_tzte_Gesamtkosten).toFixed(2)
                }

                column.innerHTML +=
                    "<td style=\"width: 36px;\"><a target='_blank' href='https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule18/" + Entity.id + "' style='font-family: Zoho_Puvi_Medium, sans-serif;font-size: 15;color: #5464f2;' id='Record_Name-"+uuid+"'>" + Entity.Auto_Number + "</a></td>";
                column.innerHTML +=
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Cost_category-"+uuid+"' class=\"form-control\"  value='Workshop cost' readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Quantity-"+uuid+"' class=\"form-control\"  value=\"1\" readonly></td>" +
                    "<td style=\"width: 86px;\"><input style=\"height: 35px;\" data-base-price='" + 0.00.toFixed(2) + "' id='Net_Price-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "'  onchange=\"Table.calculate('"+uuid+"','Net_Price')\"></td>" +
                    "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" value='" + 0.00.toFixed(2) + "' id='Net_Price_Total-"+uuid+"' class=\"form-control\" ></td>" +
                    "<td style=\"width: 100px;\"><input style=\"height: 35px;\" class=\"form-control\"  value='" + 0.00.toFixed(2) + "' id='Net_Discount-"+uuid+"' onchange=\"Table.calculate('"+uuid+"','Net_Discount')\"></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_Discount-"+uuid+"' class=\"form-control\"  value=\"0\" readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_in_Percent_Discount-"+uuid+"' class=\"form-control\"  value='" + 19.00.toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_in_Percent-"+uuid+"' class=\"form-control\"  value='" + 19.00.toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"height: 35px;\" class=\"form-control\"  id='Gross_Discount-"+uuid+"' value=\"0\" onchange=\"Table.calculate('"+uuid+"','Gross_Discount')\"></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_Amount-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Gross_Price-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 86px;\"><input style=\"height: 35px;border-left: 2px solid red;\"  id='Expected_Cost-"+uuid+"' class=\"form-control\"  value='" + Entity.Gesch_tzte_Gesamtkosten + "'  onchange=\"Table.calculate('"+uuid+"','Expected_Cost')\"></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Expected_Cost_Total-"+uuid+"' class=\"form-control\" value='" + 0.00.toFixed(2) + "'  readonly></td>"+
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Expected_Margin-"+uuid+"' class=\"form-control\" value='" + 0.00.toFixed(2) + "'  readonly></td>"+
                    "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\"  id='Cost-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "'  readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Cost_Total-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "' readonly></td>"+
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Contribution_Margin-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "' readonly></td>";

            }
            if(Type === "Wheels_And_Tires")
            {
                var Net_Price = Entity.Net_Price ?? 0.00;
                var Contribution_Margin = Entity.Contribution_Margin  ?? 0.00;
                var Sales_Tax_in_Percent = Entity.Sales_Tax_in_Percent  ?? 19;

                column.innerHTML +=
                    "<td style=\"width: 36px;\"><a target='_blank' href='https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule34/" + Entity.id + "' style='font-family: Zoho_Puvi_Medium, sans-serif;font-size: 15;color: #5464f2;' id='Record_Name-"+uuid+"'>" + Entity.Name + "</a></td>";
                column.innerHTML +=
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Quantity-"+uuid+"' class=\"form-control\"  value=\"1\" readonly></td>" +
                    "<td style=\"width: 86px;\"><input style=\"height: 35px;\" data-base-price='" + 0.00.toFixed(2) + "' id='Net_Price-"+uuid+"' class=\"form-control\"  value='" + (Net_Price).toFixed(2) + "'  onchange=\"Table.calculate('"+uuid+"','Net_Price')\"></td>" +
                    "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" value='" + 0.00.toFixed(2) + "' id='Net_Price_Total-"+uuid+"' class=\"form-control\" ></td>" +
                    "<td style=\"width: 100px;\"><input style=\"height: 35px;\" class=\"form-control\"  value='" + 0.00.toFixed(2) + "' id='Net_Discount-"+uuid+"' onchange=\"Table.calculate('"+uuid+"','Net_Discount')\"></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_Discount-"+uuid+"' class=\"form-control\"  value=\"0\" readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_in_Percent_Discount-"+uuid+"' class=\"form-control\"  value='" + 19.00.toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_in_Percent-"+uuid+"' class=\"form-control\"  value='" + (Sales_Tax_in_Percent).toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"height: 35px;\" class=\"form-control\"  id='Gross_Discount-"+uuid+"' value=\"0\" onchange=\"Table.calculate('"+uuid+"','Gross_Discount')\"></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_Amount-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Gross_Price-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 86px;\"><input style=\"height: 35px;border-left: 2px solid red;\"  id='Expected_Cost-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "'   onchange=\"Table.calculate('"+uuid+"','Expected_Cost')\"></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Expected_Cost_Total-"+uuid+"' class=\"form-control\" value='" + 0.00.toFixed(2) + "'  readonly></td>"+
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Expected_Margin-"+uuid+"' class=\"form-control\" value='" + 0.00.toFixed(2) + "'  readonly></td>"+
                    "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\"  id='Cost-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "'  readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Cost_Total-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "' readonly></td>"+
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Contribution_Margin-"+uuid+"' class=\"form-control\"  value='" + (Contribution_Margin).toFixed(2) + "' readonly></td>"+
                    "<td style=\"width: 26px;\"><input type='checkbox' id='Needs_Assembly-"+uuid+"' class=\"form-check-input item Needs_Assembly\"    onchange=\"Table.toggleTableFlag('Needs_Assembly-"+uuid+"')\"></td>";

            }
            if(Type === "Painting")
            {
                if(Entity.Expected_Cost == null)
                {
                    Entity.Expected_Cost = 0.00;
                }



                column.innerHTML +=
                    "<td style=\"width: 36px;\"><a target='_blank' href='https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule47/" + Entity.id + "' style='font-family: Zoho_Puvi_Medium, sans-serif;font-size: 15;color: #5464f2;' id='Record_Name-"+uuid+"'>" + Entity.Name + "</a></td>";
                column.innerHTML +=
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Quantity-"+uuid+"' class=\"form-control\"  value=\"1\" readonly></td>" +
                    "<td style=\"width: 86px;\"><input style=\"height: 35px;\" data-base-price='"+ (Entity.Net_Price).toFixed(2) +"' id='Net_Price-"+uuid+"' class=\"form-control\"  value='" + (Entity.Net_Price).toFixed(2) + "'  onchange=\"Table.calculate('"+uuid+"','Net_Price')\"></td>" +
                    "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" value='" + 0.00.toFixed(2) + "' id='Net_Price_Total-"+uuid+"' class=\"form-control\" ></td>" +
                    "<td style=\"width: 100px;\"><input style=\"height: 35px;\" class=\"form-control\"  value=\"0\" id='Net_Discount-"+uuid+"'  onchange=\"Table.calculate('"+uuid+"','Net_Discount')\"></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_Discount-"+uuid+"' class=\"form-control\"  value=\"0\" readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_in_Percent_Discount-"+uuid+"' class=\"form-control\"  value='" + 19.00.toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_in_Percent-"+uuid+"' class=\"form-control\"  value='" + (Entity.Sales_Tax_in_Percent).toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"height: 35px;\" class=\"form-control\"  id='Gross_Discount-"+uuid+"' value=\"0\" onchange=\"Table.calculate('"+uuid+"','Gross_Discount')\"></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Sales_Tax_Amount-"+uuid+"' class=\"form-control\"  value='" + (Entity.Sales_Tax_Amount).toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Gross_Price-"+uuid+"' class=\"form-control\"  value='" + (Entity.Gross_Price).toFixed(2) + "' readonly></td>" +
                    "<td style=\"width: 86px;\"><input style=\"height: 35px;border-left: 2px solid red;\"  id='Expected_Cost-"+uuid+"' class=\"form-control\"  value='" + (Entity.Expected_Cost).toFixed(2) + "'  onchange=\"Table.calculate('"+uuid+"','Expected_Cost')\"></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Expected_Cost_Total-"+uuid+"' class=\"form-control\" value='" + 0.00.toFixed(2) + "'  readonly></td>"+
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Expected_Margin-"+uuid+"' class=\"form-control\" value='" + 0.00.toFixed(2) + "'  readonly></td>"+
                    "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\"  id='Cost-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "'  readonly></td>" +
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Cost_Total-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "' readonly></td>"+
                    "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Contribution_Margin-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "' readonly></td>";

            }
            if(Type === "Painting2")
            {
                var Name = Entity.Name != null ? Entity.Name : Entity.Record_Name;


                column.innerHTML = "" +
                    "<td style=\"width: 26px;\"><input style='display: none;' type='checkbox' id='"+Entity.id +"' data-item='" + Entity.id + "' data-type='"+Type+"' data-new_item='' data-uuid='"+uuid+"'  class=\"form-check-input item \" checked='checked'></td>";
                column.innerHTML +=
                    "<td style=\"width: 36px;\"><a target='_blank' href='https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule47/" + Entity.id + "' style='font-family: Zoho_Puvi_Medium, sans-serif;font-size: 15;color: #5464f2;' id='Record_Name-" + uuid + "'>" + Name + "</a></td>";


                var Subform_Cost = 0;
                var Expected_Cost = 0;
                var Subform_Offer_Price = 0;
                self.Final_Cost.forEach(function(data){
                    if(data.Record_Name === Entity.Name )
                    {
                        Subform_Cost = data.Cost;
                        Expected_Cost = data.Expected_Cost;
                        Subform_Offer_Price = data.Offer_Price ?? 0.00;
                    }
                    if(data.Record_Name === Entity.Record_Name )
                    {
                        Subform_Cost = data.Cost ?? 0.00;
                        Expected_Cost = data.Expected_Cost ?? 0.00;
                        Subform_Offer_Price = data.Offer_Price ?? 0.00;
                    }
                });


                //Net_Price


                if(self.Match === false)
                {
                    column.innerHTML +=
                        "<td style=\"width: 86px;\"><input style=\"height: 35px;border-left: 2px solid red;\"  id='Offer_Price-" + uuid + "' class=\"form-control\"  value='" + Subform_Offer_Price.toFixed(2) + "'></td>" +
                        "<td style=\"width: 86px;\"><input style=\"height: 35px;border-left: 2px solid red;\"  id='Expected_Cost-" + uuid + "' class=\"form-control\"  value='" + Expected_Cost.toFixed(2) + "' ></td>";
                }
                if(self.Match === true)
                {
                    column.innerHTML +=
                        "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;border-left: 2px solid red;\"  id='Offer_Price-" + uuid + "' class=\"form-control\"  value='" + Subform_Offer_Price.toFixed(2) + "' readonly></td>" +
                        "<td style=\"width: 86px;\"><input style=\"height: 35px;border-left: 2px solid red;\"  id='Cost-" + uuid + "' class=\"form-control\"  value='" + Subform_Cost.toFixed(2) + "'  onchange=\"Table.colorAndCalculate()\"></td>";
                }



            }
            if(Type === "Vendors")
            {

                column.innerHTML = "" +
                    "<td style=\"width: 26px;\"><input style='display: none;' type='checkbox' data-new_item='' class=\"form-check-input item \" checked='checked'></td>"+
                    "<td style=\"width: 100px;\"></td>" +
                    "<td style=\"width: 86px;text-align: end;vertical-align: middle;font-size:0.9rem;color:#414346;font-family: Zoho_Puvi_Medium, sans-serif;font-weight: bold;\">Vendor:</td>";

                var html = "" +
                    "<select style=\"height: 35px;font-size:0.9rem;color:#414346;font-family: Zoho_Puvi_Medium, sans-serif;\" class=\"form-select\" id='Vendor'>";

                self.Vendors.data.forEach(function(Vendor){
                    if(Vendor.Type_of_Vendor === "Paintings")
                    {
                        html+= "<option value='"+Vendor.id+"'>"+Vendor.Vendor_Name+"</option>";
                    }
                });
                html+="</select>";


                column.innerHTML +=
                    "<td style=\"width: 100px;\">" + html + "</td>";
            }
            if(Type === "Match Total Net Cost")
            {

                column.innerHTML = "" +
                    "<td style=\"width: 26px;\"><input style='display: none;' type='checkbox' data-new_item='' class=\"form-check-input item \"></td>"+
                    "<td style=\"width: 100px;\"></td>"+
                    "<td style=\"width: 86px;vertical-align: middle;font-size:0.9rem;color:#414346;font-family: Zoho_Puvi_Medium, sans-serif;font-weight: bold;\">" +
                    "Total Net Cost:" +
                    "</td>"+
                    "<td style=\"width: 86px;\"><input style=\"height: 35px;\" id='Total_Net_Cost' class=\"form-control match-validation\"  value='"+0.00.toFixed(2)+"' readonly></td>";
            }
            if(Type === "Match Total Cost and Bills")
            {

                column.innerHTML = "" +
                    "<td style=\"width: 26px;\"><input style='display: none;' type='checkbox' data-new_item='' class=\"form-check-input item \"></td>"+
                    "<td style=\"width: 100px;\"></td>"+
                    "<td style=\"width: 86px;vertical-align: middle;font-size:0.9rem;color:#414346;font-family: Zoho_Puvi_Medium, sans-serif;font-weight: bold;\">" +
                    "Total Cost and Bills:" +
                    "</td>"+
                    "<td style=\"width: 86px;\"><input style=\"height: 35px;\"  class=\"form-control match-validation\"  value='"+self.Total_Cost_and_Bills.toFixed(2)+"' readonly></td>";
            }
            if(Type === "Repairs")
            {
                if(Entity.Cost == null)
                {
                    Entity.Cost = 0;
                }
                column.innerHTML = "" +
                    "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\"  id='Cost' class=\"form-control\"  value='" + Entity.Cost.toFixed(2) + "'></td>";
            }

        wrapper.appendChild(column);
        if(Type !== "Repairs")
        {
            Table.calculate(uuid,'Quantity');
        }
        if(Type === "Match Total Net Cost" || Type === "Match Total Cost and Bills")
        {
            Table.colorAndCalculate();
        }
    },


    fillTableColumn: function(element,uuid){

        if(element.checked === true)
        {
            $("."+uuid).addClass(' filled-row');
        }
        if(element.checked === false)
        {
            $("."+uuid).removeClass('filled-row');
        }
    },


    toggleTableFlag: function(id){
        var List = document.getElementsByClassName('Needs_Assembly');

        for (var index in List) {
            List[index].checked = false;
        }
        $("#"+id).prop("checked", true);
    },


    initializeUpdateCostButton: function() {
        $("#update-widget-button").on("click", function(){
            self.ids = $("#Cost").val();
            $("#close-widget-button").click();
        });
    },


    initializeAddRowButton: function() {
        $("#add-row-widget-button").on("click", function(){
            $("#ND_Information").val("");
            $("#ND_Cost").val("");
            $("#WT_Net_Price").val("");
            $("#WT_Name").val("");
        });
    },


    initializePopupAddRowButtonWT: function() {
        $("#popup-add-row-widget-button-wt").on("click", function(){
            if($("#WT_Net_Price").val() == "")
            {
                Swal.fire({
                    title: 'Error!',
                    text: "Net Price cannot be empty.",
                    icon: 'error',
                    confirmButtonText: 'Ok'
                });
            }
            if($("#WT_Name").val() == "")
            {
                Swal.fire({
                    title: 'Error!',
                    text: "Name cannot be empty.",
                    icon: 'error',
                    confirmButtonText: 'Ok'
                });
            }
            else if(Number.isNaN(parseFloat($("#WT_Net_Price").val())))
            {
                Swal.fire({
                    title: 'Error!',
                    text: "Net Price cannot be not a number.",
                    icon: 'error',
                    confirmButtonText: 'Ok'
                });
            }else{
                var Data = {
                    'Name': $("#WT_Name").val(),
                    'Tax_Type': $("#WT_Tax_Type").val(),
                    'Net_Price': parseFloat($("#WT_Net_Price").val()),
                    'Needs_to_be_ordered': document.getElementById("WT_Needs_to_be_ordered").checked,
                    'Sales_Tax_in_Percent': 19
                };

                $(".popup-table").addClass(" popup-blur");
                $(".loader").show();

                ZOHO.CRM.API.insertRecord({Entity:"Articles",APIData:Data,Trigger:["workflow"]}).then(function(response){


                    ZOHO.CRM.API.getRecord({
                        Entity: "Articles", approved: "both", RecordID:response.data[0].details.id
                    }).then(function(Record){

                        /*
                                   In this part we need to assign car to wheels and tires

                           */
                        var CarID;
                        if(self.Module == "LeadsXCars")
                        {
                            CarID = self.LeadsXCars.data[0].Car.id;
                        }
                        if(self.Module == "DealsXCars")
                        {
                            CarID = self.DealsXCars.data[0].Car.id;
                        }
                        Data = {
                            'Wheels_and_Tires': Record.data[0].id,
                            'Fitting_Cars' : CarID
                        };
                        ZOHO.CRM.API.insertRecord({Entity:"Car_X_Wheel_and_Tire",APIData:Data,Trigger:["workflow"]}).then(function(response)
                        {
                            /*
                              In this part we need to assign car to wheels and tires

                                */
                            console.log(response);
                        });



                        if(self.Wheels_And_Tires.data == undefined)
                        {
                            self.Wheels_And_Tires.data = [];
                        }

                        self.Wheels_And_Tires.data.push(Record.data[0]);
                        Table.renderTableColumns(Record.data[0],"Wheels_And_Tires");
                        $(".popup-table").removeClass("popup-blur");
                        $(".loader").hide();
                        $("#popup-close-wt").click();
                    });
                });
            }
        });
    },


    initializePopupAddRowButton: function() {
        $("#popup-add-row-widget-button").on("click", function(){
            if($("#ND_Cost").val() == "")
            {
                Swal.fire({
                    title: 'Error!',
                    text: "Expected Cost from Sales cannot be empty.",
                    icon: 'error',
                    confirmButtonText: 'Ok'
                });
            }
            else if(Number.isNaN(parseFloat($("#ND_Cost").val())))
            {
                Swal.fire({
                    title: 'Error!',
                    text: "Expected Cost from Sales cannot be not a number.",
                    icon: 'error',
                    confirmButtonText: 'Ok'
                });
            }else{
                var CarID;
                if(self.Module == "LeadsXCars")
                {
                    CarID = self.LeadsXCars.data[0].Car.id;
                }
                if(self.Module == "DealsXCars")
                {
                    CarID = self.DealsXCars.data[0].Car.id;
                }

                var Data = {
                    'Necessary_to_do_it_Record_Basis':'No',
                    'Name': 'Workshop-',
                    'Car': CarID,
                    'Diagnosis_Type': 'Internal',
                    'Step':'New Diagnosis',
                    'Diagnosis_Reason': 'Order Processing',
                    // 'Net_Price': parseFloat($("#ND_Net_Price").val()),
                    'Expected_Cost_from_Sales': parseFloat($("#ND_Cost").val()),
                    'Informationen_f_r_die_Diagnose': $("#ND_Information").val(),
                    'Sales_Tax_in_Percent': 19
                };

                $(".popup-table").addClass(" popup-blur");
                $(".loader").show();

                ZOHO.CRM.API.insertRecord({Entity:"Repairs",APIData:Data,Trigger:["workflow"]}).then(function(response){

                    ZOHO.CRM.API.getRecord({
                        Entity: "Repairs", approved: "both", RecordID:response.data[0].details.id
                    }).then(function(Record){
                        if(self.Diagnosis.data == undefined)
                        {
                            self.Diagnosis.data = [];
                        }

                        self.Diagnosis.data.push(Record.data[0]);
                        Table.renderTableColumns(Record.data[0],"Workshop");
                        $(".popup-table").removeClass("popup-blur");
                        $(".loader").hide();
                        $("#popup-close").click();
                    });
                });
            }
        });
    },


    initializeAddUniqueServiceRowButton: function(){
        $("#add-unique-service-row-widget-button").on("click", function(){
            const wrapper = document.getElementById("table-body");
            const column = document.createElement("tr");
            const uuid = Table.uuid();
            column.setAttribute('class', uuid);


            column.innerHTML = "" +
                "<td style=\"width: 26px;\"><input type='checkbox'  data-new_item='' data-uuid='"+uuid+"' data-type='Painting' class=\"form-check-input item \" onchange=\"Table.fillTableColumn(this,'"+uuid+"')\"></td>"+
                "<td style=\"width: 100px;\"><input style=\"height: 35px;border-left: 2px solid red;\" id='Record_Name-"+uuid+"' class=\"form-control\"  value='' ></td>" +
                "<td style=\"width: 100px;\"><input style=\"height: 35px;border-left: 2px solid red;\" id='Quantity-"+uuid+"' class=\"form-control\"  value='1'  onchange=\"Table.calculate('"+uuid+"','Net_Price')\"></td>" +
                "<td style=\"width: 86px;\"><input style=\"height: 35px;border-left: 2px solid red;\" class=\"form-control\" id='Net_Price-"+uuid+"' value='" + 0.00.toFixed(2) + "' onchange=\"Table.calculate('"+uuid+"','Net_Price')\"></td>" +


                "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" value='" + 0.00.toFixed(2) + "' id='Net_Price_Total-"+uuid+"' class=\"form-control\" readonly></td>" +
                "<td style=\"width: 100px;\"><input style=\"height: 35px;\" class=\"form-control\"  id='Net_Discount-"+uuid+"' value='" + 0.00.toFixed(2) + "' onchange=\"Table.calculate('"+uuid+"','Net_Discount')\"></td>" +
                "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\"  id='Sales_Tax_Discount-"+uuid+"' value='" + 0.00.toFixed(2) + "' readonly></td>" +
                "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\" id='Sales_Tax_in_Percent_Discount-"+uuid+"' value='" + 19.00.toFixed(2) + "'  readonly></td>" +

                "<td style=\"width: 86px;\"><input style=\"height: 35px;background-color: #f5f6f8;\" class=\"form-control\" id='Sales_Tax_in_Percent-"+uuid+"' value='" + 19.00+ "' readonly></td>" +

                "<td style=\"width: 100px;\"><input style=\"height: 35px;\" class=\"form-control\"  id='Gross_Discount-"+uuid+"' value='" + 0.00.toFixed(2) + "' onchange=\"Table.calculate('"+uuid+"','Gross_Discount')\"></td>" +
                "<td style=\"width: 100px;\"><input  style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\"    value='" + 0.00.toFixed(2) + "' id='Sales_Tax_Amount-"+uuid+"'  readonly></td>" +
                "<td style=\"width: 100px;\"><input  style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\"    value='" + 0.00.toFixed(2) + "' id='Gross_Price-"+uuid+"'  readonly></td>" +
                "<td style=\"width: 86px;\"><input style=\"height: 35px;border-left: 2px solid red;\"  id='Expected_Cost-"+uuid+"' class=\"form-control\"    onchange=\"Table.calculate('"+uuid+"','Expected_Cost')\"></td>" +
                "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Expected_Cost_Total-"+uuid+"' class=\"form-control\" value='" + 0.00.toFixed(2) + "'  readonly></td>"+
                "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Expected_Margin-"+uuid+"' class=\"form-control\" value='" + 0.00.toFixed(2) + "'  readonly></td>"+
                "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\" id='Cost-"+uuid+"' value='" + 0.00.toFixed(2) + "' readonly></td>" +
                "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Cost_Total-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "' readonly></td>"+
                "<td style=\"width: 100px;\"><input  style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\" id='Contribution_Margin-"+uuid+"' value='" + 0.00.toFixed(2) + "' readonly></td>";

            wrapper.appendChild(column);
            Table.fillAndCalculate(uuid,{value: "-1"});
        });
    },


    initializeAddServiceRowButton: function(WSList,Type) {
        $("#add-service-row-widget-button").on("click", function(){
            const wrapper = document.getElementById("table-body");
            const column = document.createElement("tr");
            const uuid = Table.uuid();
            column.setAttribute('class', uuid);
            column.innerHTML = "" +
            "<td style=\"width: 26px;\"><input type='checkbox'  checked data-item='' data-new_item='' data-type='"+Type+"' data-new_service_item='"+uuid+"' data-uuid='"+uuid+"' class=\"form-check-input item\" onchange=\"Table.deleteRow('"+uuid+"')\"></td>"+
            "<td style=\"width: 86px;\">" + Table.buildServiceListHtml(WSList, uuid)+ "</td>" +
            "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Cost_category-"+uuid+"' class=\"form-control\"  value='' readonly></td>" +
            "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Quantity-"+uuid+"' class=\"form-control\"  value='" + 0 + "' readonly></td>" +
            "<td style=\"width: 86px;\"><input style=\"height: 35px;\" class=\"form-control\" id='Net_Price-"+uuid+"' value='" + 0.00.toFixed(2) + "' onchange=\"Table.calculate('"+uuid+"','Net_Price')\"></td>" +
            "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" value='" + 0.00.toFixed(2) + "' id='Net_Price_Total-"+uuid+"' class=\"form-control\" ></td>" +
            "<td style=\"width: 100px;\"><input style=\"height: 35px;\" class=\"form-control\"  id='Net_Discount-"+uuid+"' value='" + 0.00.toFixed(2) + "' onchange=\"Table.calculate('"+uuid+"','Net_Discount')\"></td>" +
            "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\"  id='Sales_Tax_Discount-"+uuid+"' value='" + 0.00.toFixed(2) + "' readonly></td>" +

            "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\" id='Sales_Tax_in_Percent_Discount-"+uuid+"' value='" + 19.00.toFixed(2) + "'  readonly></td>" +
            "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\" id='Sales_Tax_in_Percent-"+uuid+"' value='" + 19.00.toFixed(2) + "'  readonly></td>" +

            "<td style=\"width: 100px;\"><input style=\"height: 35px;\" class=\"form-control\"  id='Gross_Discount-"+uuid+"' value='" + 0.00.toFixed(2) + "' onchange=\"Table.calculate('"+uuid+"','Gross_Discount')\"></td>" +
            "<td style=\"width: 100px;\"><input  style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\"    value='" + 0.00.toFixed(2) + "' id='Sales_Tax_Amount-"+uuid+"'  readonly></td>" +
            "<td style=\"width: 100px;\"><input  style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\"    value='" + 0.00.toFixed(2) + "' id='Gross_Price-"+uuid+"'  readonly></td>" +
            "<td style=\"width: 86px;\"><input style=\"height: 35px;border-left: 2px solid red;\"  id='Expected_Cost-"+uuid+"' class=\"form-control\"    onchange=\"Table.calculate('"+uuid+"','Expected_Cost')\"></td>" +
            "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Expected_Cost_Total-"+uuid+"' class=\"form-control\" value='" + 0.00.toFixed(2) + "'  readonly></td>"+
            "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Expected_Margin-"+uuid+"' class=\"form-control\" value='" + 0.00.toFixed(2) + "'  readonly></td>"+
            "<td style=\"width: 86px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\" id='Cost-"+uuid+"' value='" + 0.00.toFixed(2) + "' readonly></td>" +
            "<td style=\"width: 100px;\"><input style=\"background-color: #f5f6f8;height: 35px;\" id='Cost_Total-"+uuid+"' class=\"form-control\"  value='" + 0.00.toFixed(2) + "' readonly></td>"+
            "<td style=\"width: 100px;\"><input  style=\"background-color: #f5f6f8;height: 35px;\" class=\"form-control\" id='Contribution_Margin-"+uuid+"' value='" + 0.00.toFixed(2) + "' readonly></td>";

            wrapper.appendChild(column);
            Table.fillAndCalculate(uuid,{value: "0"});
        });
    },


    buildServiceListHtml: function(WSList,uuid) {
        html = "" +
            "<select style=\"height: 35px;font-size:0.9rem;color:#414346;font-family: Zoho_Puvi_Medium, sans-serif;\" " +
            " class=\"form-select Workshop_Services\" " +
            " aria-label=\"Workshop Services\" " +
            " onchange=\"Table.fillAndCalculate('"+uuid+"',this)\"" +
            " id='Service-"+uuid+"'>";

            html+= "<option value='0'>None</option>";
        WSList.data.forEach(function(Workshop_Service){
            html+= "<option value='"+Workshop_Service.id+"' " +
                " data-Net_Price='"+Workshop_Service.Net_Price+"'" +
                " data-Cost_category='"+(Workshop_Service.Cost_category ?? "")+"'" +
                " data-id='"+Workshop_Service.id+"'" +
                " data-Sales_Tax_In_Percent='"+Workshop_Service.Sales_Tax_in_Percent+"'" +
                ">"+Workshop_Service.Name+"</option>";

        });

        html+="</select>";

        return html;
    },


    buildDiagnosisReasonListHtml: function(uuid) {
        Field = null;
        Fields = self.fields;
        Fields.forEach(function(Item){
            if(Item.api_name == "Diagnosis_Reason")
            {
                Field  = Item;
            }
        });


        html = "" +
            "<select style=\"height: 35px;font-size:0.9rem;color:#414346;font-family: Zoho_Puvi_Medium, sans-serif;\" " +
            " class=\"form-select Diagnosis_Reason\" " +
            " aria-label=\"Diagnosis_Reason\" " +
            " id='Diagnosis_Reason-"+uuid+"'>";


        Field.pick_list_values.forEach(function(Workshop_Service){
            if(Workshop_Service.display_value != "-None-")
            {
                html+= "<option value='"+Workshop_Service.display_value+"'>"+Workshop_Service.display_value+"</option>";
            }

        });

        html+="</select>";

        return html;
    },


    beforeSubmit: function()
    {
        var Error_Message = "Please add records";
        var Has_Error = false;
        var counter = 0;



        var Widget_Expected_Cost_Total = 0;
        $("#table-body tr").each(function(index,tr) {
            if ($(tr).find('input[type=checkbox]') !== undefined) {
                if ($(tr).find('input[type=checkbox]')[0].checked) {
                    counter ++;
                    var row = {};
                    var id = $(tr).find('input[type=checkbox]')[0].id;
                    var type = $(tr).find('input[type=checkbox]')[0].dataset.type;
                    self.row_type = type;
                    var uuid = $(tr).find('input[type=checkbox]')[0].dataset.uuid;
                    var record = {};


                    if(type === "Service")
                    {
                        if($("#Service-"+uuid).val() === "0")
                        {
                            Error_Message = "The service has not been selected.";
                            Has_Error = true;
                        }
                        if($("#Expected_Cost-"+uuid).val() === "")
                        {
                            Error_Message = "Expected Cost cannot be empty.";
                            Has_Error = true;
                        }
                    }
                    if(type === "Workshop")
                    {
                        self.Diagnosis.data.forEach(function(Workshop){
                            if(Workshop.id === id )
                            {
                                record = Workshop;
                                if($("#Expected_Cost-"+uuid).val() === "")
                                {
                                    Error_Message = "Expected Cost cannot be empty.";
                                    Has_Error = true;
                                }
                            }
                        });
                    }
                    if(type === "Wheels_And_Tires")
                    {
                        self.Wheels_And_Tires.data.forEach(function(Wheel_And_Tire){
                            if(Wheel_And_Tire.id === id )
                            {
                                record = Wheel_And_Tire;
                                if($("#Expected_Cost-"+uuid).val() === "")
                                {
                                    Error_Message = "Expected Cost cannot be empty.";
                                    Has_Error = true;
                                }
                                if($("#Expected_Cost-"+uuid).val() === "0.00")
                                {
                                    Error_Message = "Expected Cost must be greater than zero.";
                                    Has_Error = true;
                                }
                            }
                        });
                    }
                    if(type === "Painting")
                    {
                        self.Paintings.data.forEach(function(Painting_Articles){
                            if(Painting_Articles.id === id )
                            {
                                record = Painting_Articles;
                                if($("#Expected_Cost-"+uuid).val() === "")
                                {
                                    Error_Message = "Expected Cost cannot be empty.";
                                    Has_Error = true;
                                }
                            }
                        });

                        if(id === "")
                        {
                            if($("#Record_Name-"+uuid).val() === "")
                            {
                                Error_Message = "Record Name cannot be empty.";
                                Has_Error = true;
                            }
                            if($("#Quantity-"+uuid).val() === "")
                            {
                                Error_Message = "Quantity cannot be empty.";
                                Has_Error = true;
                            }
                            if($("#Net_Price-"+uuid).val() === "")
                            {
                                Error_Message = "Expected Cost cannot be empty.";
                                Has_Error = true;
                            }
                            if($("#Sales_Tax_in_Percent-"+uuid).val() === "")
                            {
                                Error_Message = "Sales Tax in Percent cannot be empty.";
                                Has_Error = true;
                            }
                            if($("#Expected_Cost-"+uuid).val() === "")
                            {
                                Error_Message = "Expected Cost cannot be empty.";
                                Has_Error = true;
                            }
                        }
                    }
                    if(type === "Painting2")
                    {
                        if(self.Match === true)
                        {
                            if($("#Offer_Price-"+uuid).val() === "" || $("#Offer_Price-"+uuid).val() === "0.00")
                            {
                                Error_Message = "Offer Price cannot be empty or equal 0.";
                                Has_Error = true;
                            }
                            if($("#Cost-"+uuid).val() === "" || $("#Cost-"+uuid).val() === "0.00")
                            {
                                Error_Message = "Cost cannot be empty or equal 0.";
                                Has_Error = true;
                            }
                            Widget_Expected_Cost_Total += parseFloat($("#Cost-"+uuid).val());
                        }
                        if(self.Match === false)
                        {
                            if($("#Offer_Price-"+uuid).val() === "" || $("#Offer_Price-"+uuid).val() === "0.00")
                            {
                                Error_Message = "Offer Price cannot be empty or equal 0.";
                                Has_Error = true;
                            }
                            if($("#Expected_Cost-"+uuid).val() === "" || $("#Expected_Cost-"+uuid).val() === "0.00")
                            {
                                Error_Message = "Expected Cost cannot be empty or equal 0.";
                                Has_Error = true;
                            }
                        }


                    }
                }
            }
        });

        if(self.Match === true && Has_Error === false)
        {
            if(self.Total_Cost_and_Bills !== Widget_Expected_Cost_Total)
            {
                Error_Message = "Total Costs do not match the previously provided amount. Please adjust.";
                Has_Error = true;
            }
        }


        if(counter === 0  && Has_Error === false)
        {
            Has_Error = true;
        }

        return {"Has_Error":Has_Error,"Error_Message":Error_Message};
    },


    initializeApplyButton: function (request_uuid, car_id) {
        $("#apply-widget-button").on("click", function(){




            var validation = Table.beforeSubmit();

             var Error_Message = validation.Error_Message;
             var Has_Error = validation.Has_Error;
             if(Has_Error)
             {
                 Swal.fire({
                     title: 'Error!',
                     text: Error_Message,
                     icon: 'error',
                     confirmButtonText: 'Ok'
                 });
             }
            if(!Has_Error)
            {
                $(this).prop("disabled", true);
                var counter = 0;
                if(self.Module == "LeadsXCars")
                {
                    $("#table-body tr").each(function(index,tr) {
                        if($(tr).find('input[type=checkbox]') !== undefined)
                        {
                            if($(tr).find('input[type=checkbox]')[0].checked)
                            {
                                var row = {};
                                var id = $(tr).find('input[type=checkbox]')[0].id;
                                var type = $(tr).find('input[type=checkbox]')[0].dataset.type;
                                self.row_type = type;
                                var uuid = $(tr).find('input[type=checkbox]')[0].dataset.uuid;
                                var record = {};

                                if(type === "Service")
                                {
                                    for (let option of $("#Service-"+uuid)[0].children) {
                                        if($("#Service-"+uuid).val() === option.attributes.value.nodeValue)
                                        {
                                            id = $(option).data("id");
                                            break;
                                        }
                                    }

                                    self.Services.data.forEach(function(Service){
                                        if(Service.id === id )
                                        {
                                            record = Service;
                                        }
                                    });

                                    row = {
                                        'Cost_category': $("#Cost_category-"+uuid).val(),
                                        'Quantity': parseInt($("#Quantity-"+uuid).val()),
                                        'Net_Price': parseFloat($("#Net_Price-"+uuid).val()).toFixed(2),
                                        'Net_Discount':parseFloat($("#Net_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Discount':parseFloat($("#Sales_Tax_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent_Discount':parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent':parseFloat($("#Sales_Tax_in_Percent-"+uuid).val()).toFixed(2),
                                        'Gross_Discount':parseFloat($("#Gross_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Amount':parseFloat($("#Sales_Tax_Amount-"+uuid).val()).toFixed(2),
                                        'Gross_Price':parseFloat($("#Gross_Price-"+uuid).val()).toFixed(2),
                                        'Cost':parseFloat($("#Cost-"+uuid).val()).toFixed(2),
                                        'Contribution_Margin':parseFloat($("#Contribution_Margin-"+uuid).val()).toFixed(2),
                                        'Expected_Cost':parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2),
                                        'Expected_Margin':parseFloat($("#Expected_Margin-"+uuid).val()).toFixed(2),
                                        'Description':record.Description,
                                        'Record_Name':record.Name,
                                        'row_id': Table.getRandomNumbers(),
                                        'URL':'https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule48/'+id
                                    };

                                    self.LeadsXCars.data[0].Workshop_Prices.push(row);
                                    row.Sales_Commission = 0.00;
                                    self.LeadsXCars.data[0].Summary_Prices.push(row);
                                    counter++;
                                }
                                if(type === "Workshop")
                                {
                                    self.Diagnosis.data.forEach(function(Workshop){
                                        if(Workshop.id === id )
                                        {
                                            record = Workshop;
                                        }
                                    });

                                    row = {
                                        'Cost_category': $("#Cost_category-"+uuid).val(),
                                        'Quantity':1,
                                        'Net_Price': parseFloat($("#Net_Price-"+uuid).val()).toFixed(2),
                                        'Net_Discount':parseFloat($("#Net_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Discount':parseFloat($("#Sales_Tax_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent_Discount':parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent':parseFloat($("#Sales_Tax_in_Percent-"+uuid).val()).toFixed(2),
                                        'Gross_Discount':parseFloat($("#Gross_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Amount':parseFloat($("#Sales_Tax_Amount-"+uuid).val()).toFixed(2),
                                        'Gross_Price':parseFloat($("#Gross_Price-"+uuid).val()).toFixed(2),
                                        'Cost':parseFloat($("#Cost-"+uuid).val()).toFixed(2),
                                        'Contribution_Margin':parseFloat($("#Contribution_Margin-"+uuid).val()).toFixed(2),
                                        'Expected_Cost':parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2),
                                        'Expected_Margin':parseFloat($("#Expected_Margin-"+uuid).val()).toFixed(2),
                                        'Description':record.Description,
                                        'Record_Name':record.Auto_Number,
                                        'row_id': Table.getRandomNumbers(),
                                        'URL':'https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule18/'+id
                                    };

                                    self.LeadsXCars.data[0].Workshop_Prices.push(row);
                                    row.Sales_Commission = 0.00;
                                    self.LeadsXCars.data[0].Summary_Prices.push(row);
                                    counter++;
                                }
                                if(type === "Wheels_And_Tires")
                                {
                                    self.Wheels_And_Tires.data.forEach(function(Wheel_And_Tire){
                                        if(Wheel_And_Tire.id === id )
                                        {
                                            record = Wheel_And_Tire;
                                        }
                                    });


                                    var Record_Name = {
                                        'id': id,
                                        'name': record.Name,
                                        'module': 'CustomModule34'
                                    };


                                    var Needs_Assembly = document.getElementById("Needs_Assembly-"+uuid).checked;

                                    if(Needs_Assembly === true)
                                    {
                                        self.LeadsXCars.data[0].Article_Prices.forEach(function(Record,index){
                                            self.LeadsXCars.data[0].Article_Prices[index].Needs_Assembly = false;
                                        });
                                    }

                                    row = {
                                        'Quantity':1,
                                        'Net_Price': parseFloat($("#Net_Price-"+uuid).val()).toFixed(2),
                                        'Net_Discount':parseFloat($("#Net_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Discount':parseFloat($("#Sales_Tax_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent_Discount':parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent':parseFloat($("#Sales_Tax_in_Percent-"+uuid).val()).toFixed(2),
                                        'Gross_Discount':parseFloat($("#Gross_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Amount':parseFloat($("#Sales_Tax_Amount-"+uuid).val()).toFixed(2),
                                        'Gross_Price':parseFloat($("#Gross_Price-"+uuid).val()).toFixed(2),
                                        'Cost':parseFloat($("#Cost-"+uuid).val()).toFixed(2),
                                        'Contribution_Margin':parseFloat($("#Contribution_Margin-"+uuid).val()).toFixed(2),
                                        'Expected_Cost':parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2),
                                        'Expected_Margin':parseFloat($("#Expected_Margin-"+uuid).val()).toFixed(2),
                                        'Needs_Assembly': Needs_Assembly,
                                        'Description':record.Description,
                                        'Record_Name':Record_Name,
                                        'row_id': id,
                                      //  'URL':'https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule34/'+id
                                    };

                                    sprow = {
                                        'Quantity':1,
                                        'Net_Price': parseFloat($("#Net_Price-"+uuid).val()).toFixed(2),
                                        'Net_Discount':parseFloat($("#Net_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Discount':parseFloat($("#Sales_Tax_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent_Discount':parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent':parseFloat($("#Sales_Tax_in_Percent-"+uuid).val()).toFixed(2),
                                        'Gross_Discount':parseFloat($("#Gross_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Amount':parseFloat($("#Sales_Tax_Amount-"+uuid).val()).toFixed(2),
                                        'Gross_Price':parseFloat($("#Gross_Price-"+uuid).val()).toFixed(2),
                                        'Cost':parseFloat($("#Cost-"+uuid).val()).toFixed(2),
                                        'Contribution_Margin':parseFloat($("#Contribution_Margin-"+uuid).val()).toFixed(2),
                                        'Expected_Cost':parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2),
                                        'Expected_Margin':parseFloat($("#Expected_Margin-"+uuid).val()).toFixed(2),
                                        'Needs_Assembly': document.getElementById("Needs_Assembly-"+uuid).checked,
                                        'Description':record.Description,
                                        'Record_Name':record.Name,
                                        'row_id': id,
                                        'URL':'https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule34/'+id
                                    };

                                    self.LeadsXCars.data[0].Article_Prices.push(row);
                                    row.Sales_Commission = 0.00;
                                    self.LeadsXCars.data[0].Summary_Prices.push(sprow);
                                    counter++;
                                }
                                if(type === "Painting")
                                {
                                    if(id === "")
                                    {
                                        row = {
                                            'Quantity':parseInt($("#Quantity-"+uuid).val()),
                                            'Net_Price': parseFloat($("#Net_Price-"+uuid).val()).toFixed(2),
                                            'Net_Discount':parseFloat($("#Net_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_Discount':parseFloat($("#Sales_Tax_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_in_Percent_Discount':parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_in_Percent':parseFloat($("#Sales_Tax_in_Percent-"+uuid).val()).toFixed(2),
                                            'Gross_Discount':parseFloat($("#Gross_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_Amount':parseFloat($("#Sales_Tax_Amount-"+uuid).val()).toFixed(2),
                                            'Gross_Price':parseFloat($("#Gross_Price-"+uuid).val()).toFixed(2),
                                            'Cost':parseFloat($("#Cost-"+uuid).val()).toFixed(2),
                                            'Contribution_Margin':parseFloat($("#Contribution_Margin-"+uuid).val()).toFixed(2),
                                            'Expected_Cost':parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2),
                                            'Expected_Margin':parseFloat($("#Expected_Margin-"+uuid).val()).toFixed(2),
                                            'Description':"",
                                            'Record_Name':$("#Record_Name-"+uuid).val(),
                                            'row_id': Table.getRandomNumbers(),
                                            'URL':''
                                        };
                                    }
                                    if(id !== "")
                                    {
                                        self.Paintings.data.forEach(function(Painting_Articles){
                                            if(Painting_Articles.id === id )
                                            {
                                                record = Painting_Articles;
                                            }
                                        });
                                        row = {
                                            'Quantity':1,
                                            'Net_Price': parseFloat($("#Net_Price-"+uuid).val()).toFixed(2),
                                            'Net_Discount':parseFloat($("#Net_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_Discount':parseFloat($("#Sales_Tax_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_in_Percent_Discount':parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_in_Percent':parseFloat($("#Sales_Tax_in_Percent-"+uuid).val()).toFixed(2),
                                            'Gross_Discount':parseFloat($("#Gross_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_Amount':parseFloat($("#Sales_Tax_Amount-"+uuid).val()).toFixed(2),
                                            'Gross_Price':parseFloat($("#Gross_Price-"+uuid).val()).toFixed(2),
                                            'Cost':parseFloat($("#Cost-"+uuid).val()).toFixed(2),
                                            'Contribution_Margin':parseFloat($("#Contribution_Margin-"+uuid).val()).toFixed(2),
                                            'Expected_Cost':parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2),
                                            'Expected_Margin':parseFloat($("#Expected_Margin-"+uuid).val()).toFixed(2),
                                            'Description':record.Description,
                                            'Record_Name':record.Name,
                                            'row_id': Table.getRandomNumbers(),
                                            'URL':'https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule47/'+id
                                        };
                                    }

                                    self.LeadsXCars.data[0].Painting_Prices.push(row);
                                    row.Sales_Commission = 0.00;
                                    self.LeadsXCars.data[0].Summary_Prices.push(row);
                                    counter++;
                                }
                            }
                        }
                    });

                    if(counter > 0 && !Has_Error)
                    {
                        self.LeadsXCars.data[0].Summary_Prices.forEach(function(Record,index)
                        {
                            if(self.LeadsXCars.data[0].Summary_Prices[index] != undefined)
                            {
                                if(self.LeadsXCars.data[0].Summary_Prices[index].id !== undefined)
                                {
                                    delete self.LeadsXCars.data[0].Summary_Prices[index].id;
                                }
                            }

                        });
                        self.LeadsXCars.data[0].Workshop_Prices.forEach(function(Record,index)
                        {
                            if(self.LeadsXCars.data[0].Summary_Prices[index] != undefined)
                            {
                                if(self.LeadsXCars.data[0].Summary_Prices[index].id != undefined)
                                {
                                    delete self.LeadsXCars.data[0].Summary_Prices[index].id;
                                }
                            }
                        });
                        self.LeadsXCars.data[0].Article_Prices.forEach(function(Record,index)
                        {
                            if(self.LeadsXCars.data[0].Summary_Prices[index] != undefined)
                            {
                                if(self.LeadsXCars.data[0].Summary_Prices[index].id != undefined)
                                {
                                    delete self.LeadsXCars.data[0].Summary_Prices[index].id;
                                }
                            }
                        });
                        self.LeadsXCars.data[0].Painting_Prices.forEach(function(Record,index)
                        {
                            if(self.LeadsXCars.data[0].Summary_Prices[index] != undefined)
                            {
                                if(self.LeadsXCars.data[0].Summary_Prices[index].id != undefined)
                                {
                                    delete self.LeadsXCars.data[0].Summary_Prices[index].id;
                                }
                            }
                        });


                        /**
                         * Calculate Totals In Summary Subform
                         */
                        var Total_Sales_Commission = 0;
                        var Total_Cost = 0;
                        var Total_Contribution_Margin = 0;
                        var Total_Expected_Cost = 0;
                        var Total_Expected_Contribution_Margin = 0;
                        var Sales_Commission_Financing = (self.LeadsXCars.data[0].Sales_Commission_Financing == null) ? 0 : parseFloat(self.LeadsXCars.data[0].Sales_Commission_Financing);
                        self.LeadsXCars.data[0].Summary_Prices.forEach(function(Record){
                            Total_Sales_Commission += parseFloat(Record.Sales_Commission);
                            Total_Cost  += parseFloat(Record.Cost);
                            Total_Contribution_Margin  += parseFloat(Record.Contribution_Margin);
                            Total_Expected_Cost += parseFloat(Record.Expected_Cost);
                            Total_Expected_Contribution_Margin += parseFloat(Record.Expected_Margin);
                        });


                        /**
                         * Adding Trade In Rows To Summary Subform
                         */
                        var Summary_with_trade_in = [];
                        self.LeadsXCars.data[0].Summary_Prices.forEach(function(Record){
                            Summary_with_trade_in.push(Record);
                        });
                        self.Lead.data[0].Lead_Trade_In.forEach(function(Record){
                            delete Record.id;
                            Record.URL = "https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule35/" + Record.Record_Name.id;
                            Record.Record_Name = Record.Record_Name.name;
                            Record.Net_Price = parseFloat(Record.Net_Price) - (parseFloat(Record.Net_Price) * 2);
                            Record.Sales_Tax_Amount = parseFloat(Record.Input_Tax_Amount) - (parseFloat(Record.Input_Tax_Amount) * 2);
                            Record.Gross_Price = parseFloat(Record.Gross_Price) - (parseFloat(Record.Gross_Price) * 2);
                            Record.Sales_Commission = 0.00;
                            Record.Net_Discount = 0.00;
                            Record.Gross_Discount = 0.00;
                            Record.Sales_Tax_in_Percent_Discount = 0.00;
                            Record.Sales_Tax_in_Percent = Record.Input_Tax_in_Percent;
                            Record.Cost = 0.00;
                            Record.Expected_Cost = 0.00;
                            Summary_with_trade_in.push(Record);
                        });

                        /**
                         * Calculate Totals In Summary Subform Lead
                         */
                        var Total_Cost_Lead = 0;
                        var Total_Contribution_Margin_Lead = 0;
                        var Total_Expected_Cost_Lead = 0;
                        var Total_Expected_Contribution_Margin_Lead = 0;
                        Summary_with_trade_in.forEach(function(Record){

                            Total_Cost_Lead  += parseFloat(Record.Cost);
                            if(Record.Contribution_Margin === undefined)
                            {
                                Record.Contribution_Margin =  - parseFloat(Record.Net_Price_Total) - (parseFloat(Record.Cost) * parseFloat(Record.Quantity));
                            }
                            Total_Contribution_Margin_Lead  += parseFloat(Record.Contribution_Margin);
                            Total_Expected_Cost_Lead += parseFloat(Record.Expected_Cost);
                            if(Record.Expected_Margin === undefined)
                            {
                                Record.Expected_Margin =  - parseFloat(Record.Net_Price_Total) - (parseFloat(Record.Expected_Cost) * parseFloat(Record.Quantity));
                            }
                            Total_Expected_Contribution_Margin_Lead += parseFloat(Record.Expected_Margin);
                        });

                        var config={
                            Entity:"Leads",
                            APIData:{
                                "id": self.LeadsXCars.data[0].Lead.id,
                                //"Lead_Cars_Summary":self.LeadsXCars.data[0].Summary_Prices,
                                //"Lead_Summary": Summary_with_trade_in,
                                "Expected_Cost":Total_Expected_Cost_Lead,
                                "Expected_Contribution_Margin":Total_Expected_Contribution_Margin_Lead,
                                "Cost":Total_Cost_Lead,
                                "Contribution_Margin1":Total_Contribution_Margin_Lead
                            },
                            Trigger:["workflow"]
                        };
                        ZOHO.CRM.API.updateRecord(config).then(function(data){


                            if(self.row_type === "Workshop" || self.row_type === "Service")
                            {
                                config={
                                    Entity:"LeadsXCars",
                                    APIData:{
                                        "id": self.LeadsXCars.data[0].id,
                                        "Article_Prices": self.LeadsXCars.data[0].Article_Prices,
                                        "Workshop_Prices": self.LeadsXCars.data[0].Workshop_Prices,
                                        "Summary_Prices": self.LeadsXCars.data[0].Summary_Prices,
                                        "Cost1": Total_Cost,
                                        "Contribution_Margin": Total_Contribution_Margin,
                                        "Expected_Cost": Total_Expected_Cost,
                                        "Expected_Margin": Total_Expected_Contribution_Margin,
                                        "Total_Sales_Commission": Sales_Commission_Financing + Total_Sales_Commission
                                    },
                                    Trigger:["workflow"]
                                };
                            }
                            if(self.row_type === "Wheels_And_Tires")
                            {
                                config={
                                    Entity:"LeadsXCars",
                                    APIData:{
                                        "id": self.LeadsXCars.data[0].id,
                                        "Article_Prices": self.LeadsXCars.data[0].Article_Prices,
                                        "Summary_Prices": self.LeadsXCars.data[0].Summary_Prices,
                                        "Cost1": Total_Cost,
                                        "Contribution_Margin": Total_Contribution_Margin,
                                        "Expected_Cost": Total_Expected_Cost,
                                        "Expected_Margin": Total_Expected_Contribution_Margin,
                                        "Total_Sales_Commission": Sales_Commission_Financing + Total_Sales_Commission
                                    },
                                    Trigger:["workflow"]
                                };
                            }
                            if(self.row_type === "Painting")
                            {
                                config={
                                    Entity:"LeadsXCars",
                                    APIData:{
                                        "id": self.LeadsXCars.data[0].id,
                                        "Painting_Prices": self.LeadsXCars.data[0].Painting_Prices,
                                        "Summary_Prices": self.LeadsXCars.data[0].Summary_Prices,
                                        "Cost1": Total_Cost,
                                        "Contribution_Margin": Total_Contribution_Margin,
                                        "Expected_Cost": Total_Expected_Cost,
                                        "Expected_Margin": Total_Expected_Contribution_Margin,
                                        "Total_Sales_Commission": Sales_Commission_Financing + Total_Sales_Commission
                                    },
                                    Trigger:["workflow"]
                                };
                            }
                            ZOHO.CRM.API.updateRecord(config).then(function(data){

                                /**
                                 *  execute zoho function for update lead subforms
                                 */
                                var parameters ={"arguments": JSON.stringify({"CXLID" : self.LeadsXCars.data[0].id})};

                                ZOHO.CRM.FUNCTIONS.execute('updateleadsubforms', parameters).then(function(data){

                                    ZDK.Client.sendResponse(request_uuid, {ids: "update data trought widget"});
                                });
                            });




                        });
                    }else
                    {
                        Swal.fire({
                            title: 'Error!',
                            text: Error_Message,
                            icon: 'error',
                            confirmButtonText: 'Ok'
                        });
                    }
                }
                if(self.Module == "DealsXCars")
                {
                    var rows = [];
                    $("#table-body tr").each(function(index,tr) {
                        if($(tr).find('input[type=checkbox]') !== undefined)
                        {
                            if($(tr).find('input[type=checkbox]')[0].checked)
                            {
                                var row = {};
                                var id = $(tr).find('input[type=checkbox]')[0].id;
                                var type = $(tr).find('input[type=checkbox]')[0].dataset.type;
                                self.row_type = type;
                                var uuid = $(tr).find('input[type=checkbox]')[0].dataset.uuid;
                                var record = {};

                                if(type === "Service")
                                {
                                    for (let option of $("#Service-"+uuid)[0].children) {
                                        if($("#Service-"+uuid).val() === option.attributes.value.nodeValue)
                                        {
                                            id = $(option).data("id");
                                            break;
                                        }
                                    }
                                    self.Services.data.forEach(function(Service){
                                        if(Service.id === id )
                                        {
                                            record = Service;
                                        }
                                    });
                                    row = {
                                        'Cost_category': $("#Cost_category-"+uuid).val(),
                                        'Quantity':1,
                                        'Net_Price': parseFloat($("#Net_Price-"+uuid).val()).toFixed(2),
                                        'Net_Discount':parseFloat($("#Net_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Discount':parseFloat($("#Sales_Tax_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent_Discount':parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent':parseFloat($("#Sales_Tax_in_Percent-"+uuid).val()).toFixed(2),
                                        'Gross_Discount':parseFloat($("#Gross_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Amount':parseFloat($("#Sales_Tax_Amount-"+uuid).val()).toFixed(2),
                                        'Gross_Price':parseFloat($("#Gross_Price-"+uuid).val()).toFixed(2),
                                        'Cost':parseFloat($("#Cost-"+uuid).val()).toFixed(2),
                                        'Contribution_Margin':parseFloat($("#Contribution_Margin-"+uuid).val()).toFixed(2),
                                        'Expected_Cost':parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2),
                                        'Expected_Margin':parseFloat($("#Expected_Margin-"+uuid).val()).toFixed(2),
                                        'Description':record.Description,
                                        'Record_Name':record.Name,
                                        'row_id': Table.getRandomNumbers(),
                                        'URL':'https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule48/'+id
                                    };
                                    rows.push(row);
                                }
                                if(type === "Workshop")
                                {
                                    self.Diagnosis.data.forEach(function(Workshop){
                                        if(Workshop.id === id )
                                        {
                                            record = Workshop;
                                        }
                                    });
                                    row = {
                                        'Cost_category': $("#Cost_category-"+uuid).val(),
                                        'Quantity':1,
                                        'Net_Price': parseFloat($("#Net_Price-"+uuid).val()).toFixed(2),
                                        'Net_Discount':parseFloat($("#Net_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Discount':parseFloat($("#Sales_Tax_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent_Discount':parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent':parseFloat($("#Sales_Tax_in_Percent-"+uuid).val()).toFixed(2),
                                        'Gross_Discount':parseFloat($("#Gross_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Amount':parseFloat($("#Sales_Tax_Amount-"+uuid).val()).toFixed(2),
                                        'Gross_Price':parseFloat($("#Gross_Price-"+uuid).val()).toFixed(2),
                                        'Cost':parseFloat($("#Cost-"+uuid).val()).toFixed(2),
                                        'Contribution_Margin':parseFloat($("#Contribution_Margin-"+uuid).val()).toFixed(2),
                                        'Expected_Cost':parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2),
                                        'Expected_Margin':parseFloat($("#Expected_Margin-"+uuid).val()).toFixed(2),
                                        'Description':record.Description,
                                        'Record_Name':record.Auto_Number,
                                        'row_id': Table.getRandomNumbers(),
                                        'URL':'https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule18/'+id
                                    };
                                    rows.push(row);
                                }
                                if(type === "Wheels_And_Tires")
                                {
                                    self.Wheels_And_Tires.data.forEach(function(Wheel_And_Tire){
                                        if(Wheel_And_Tire.id === id )
                                        {
                                            record = Wheel_And_Tire;
                                        }
                                    });

                                    row = {
                                        'Quantity':1,
                                        'Net_Price': parseFloat($("#Net_Price-"+uuid).val()).toFixed(2),
                                        'Net_Discount':parseFloat($("#Net_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Discount':parseFloat($("#Sales_Tax_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent_Discount':parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_in_Percent':parseFloat($("#Sales_Tax_in_Percent-"+uuid).val()).toFixed(2),
                                        'Gross_Discount':parseFloat($("#Gross_Discount-"+uuid).val()).toFixed(2),
                                        'Sales_Tax_Amount':parseFloat($("#Sales_Tax_Amount-"+uuid).val()).toFixed(2),
                                        'Gross_Price':parseFloat($("#Gross_Price-"+uuid).val()).toFixed(2),
                                        'Cost':parseFloat($("#Cost-"+uuid).val()).toFixed(2),
                                        'Contribution_Margin':parseFloat($("#Contribution_Margin-"+uuid).val()).toFixed(2),
                                        'Expected_Cost':parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2),
                                        'Expected_Margin':parseFloat($("#Expected_Margin-"+uuid).val()).toFixed(2),
                                        'Needs_Assembly': document.getElementById("Needs_Assembly-"+uuid).checked,
                                        'Description':record.Description,
                                        'Record_Name':record.Name,
                                        'row_id': id,
                                      //  'URL':'https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule34/'+id
                                    };
                                    rows.push(row);
                                }
                                if(type === "Painting")
                                {
                                    if(id === "")
                                    {
                                        row = {
                                            'Quantity':parseInt($("#Quantity-"+uuid).val()),
                                            'Net_Price': parseFloat($("#Net_Price-"+uuid).val()).toFixed(2),
                                            'Net_Discount':parseFloat($("#Net_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_Discount':parseFloat($("#Sales_Tax_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_in_Percent_Discount':parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_in_Percent':parseFloat($("#Sales_Tax_in_Percent-"+uuid).val()).toFixed(2),
                                            'Gross_Discount':parseFloat($("#Gross_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_Amount':parseFloat($("#Sales_Tax_Amount-"+uuid).val()).toFixed(2),
                                            'Gross_Price':parseFloat($("#Gross_Price-"+uuid).val()).toFixed(2),
                                            'Cost':parseFloat($("#Cost-"+uuid).val()).toFixed(2),
                                            'Contribution_Margin':parseFloat($("#Contribution_Margin-"+uuid).val()).toFixed(2),
                                            'Expected_Cost':parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2),
                                            'Expected_Margin':parseFloat($("#Expected_Margin-"+uuid).val()).toFixed(2),
                                            'Description':"",
                                            'Record_Name':$("#Record_Name-"+uuid).val(),
                                            'row_id': Table.getRandomNumbers(),
                                            'URL':''
                                        };
                                        rows.push(row);
                                    }
                                    if(id !== "")
                                    {
                                        self.Paintings.data.forEach(function(Painting_Articles){
                                            if(Painting_Articles.id === id )
                                            {
                                                record = Painting_Articles;
                                            }
                                        });
                                        row = {
                                            'Quantity':1,
                                            'Net_Price': parseFloat($("#Net_Price-"+uuid).val()).toFixed(2),
                                            'Net_Discount':parseFloat($("#Net_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_Discount':parseFloat($("#Sales_Tax_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_in_Percent_Discount':parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_in_Percent':parseFloat($("#Sales_Tax_in_Percent-"+uuid).val()).toFixed(2),
                                            'Gross_Discount':parseFloat($("#Gross_Discount-"+uuid).val()).toFixed(2),
                                            'Sales_Tax_Amount':parseFloat($("#Sales_Tax_Amount-"+uuid).val()).toFixed(2),
                                            'Gross_Price':parseFloat($("#Gross_Price-"+uuid).val()).toFixed(2),
                                            'Cost':parseFloat($("#Cost-"+uuid).val()).toFixed(2),
                                            'Contribution_Margin':parseFloat($("#Contribution_Margin-"+uuid).val()).toFixed(2),
                                            'Expected_Cost':parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2),
                                            'Expected_Margin':parseFloat($("#Expected_Margin-"+uuid).val()).toFixed(2),
                                            'Description':record.Description,
                                            'Record_Name':record.Name,
                                            'row_id': Table.getRandomNumbers(),
                                            'URL':'https://crm.zoho.eu/crm/deinautoguide/tab/CustomModule47/'+id
                                        };
                                        rows.push(row);
                                    }
                                }
                            }
                        }
                    });
                    ZDK.Client.sendResponse(request_uuid, {ids: rows});
                }
                if(self.Module == "Painting")
                {
                    var rows = [];
                    var Expected_Painting_Costs = 0;
                    var Net_Cost = 0;
                    var Painting_Offer = 0;


                    $("#table-body tr").each(function(index,tr) {
                        if($(tr).find('input[type=checkbox]') !== undefined)
                        {
                            if($(tr).find('input[type=checkbox]')[0].checked)
                            {
                                var row = {};
                                var id = $(tr).find('input[type=checkbox]')[0].id;
                                var type = $(tr).find('input[type=checkbox]')[0].dataset.type;
                                self.row_type = type;
                                var uuid = $(tr).find('input[type=checkbox]')[0].dataset.uuid;
                                var record = {};


                                if(type === "Painting2")
                                {
                                    self.Final_Cost.forEach(function(data){
                                        if(data.Record_Name === $("#Record_Name-"+uuid)[0].innerText)
                                        {
                                            record = data;
                                        }
                                    });

                                    var Net_Price = parseFloat($("#Net_Price-"+uuid).val()).toFixed(2);
                                    if(Number.isNaN(Net_Price) || Net_Price === "NaN")
                                    {
                                        Net_Price = 0;
                                    }
                                    var CCost = parseFloat($("#Cost-"+uuid).val());
                                    if(Number.isNaN(CCost))
                                    {
                                        CCost = 0;
                                    }
                                    Net_Cost += CCost;

                                    row = {
                                        'Record_Name':record.Record_Name,
                                        'Description': record.Description,
                                        'Net_Price': record.Net_Price,
                                        'Cost': CCost,
                                        'Offer_Price':parseFloat($("#Offer_Price-"+uuid).val()).toFixed(2),
                                        'row_id': record.row_id
                                    };



                                    if(!self.Match)
                                    {
                                        row.Expected_Cost = parseFloat($("#Expected_Cost-"+uuid).val()).toFixed(2);
                                        Expected_Painting_Costs += parseFloat($("#Expected_Cost-"+uuid).val()) * 1;
                                    }
                                    if(self.Match)
                                    {
                                        row.Expected_Cost = record.Expected_Cost;
                                        Expected_Painting_Costs += row.Expected_Cost;
                                    }



                                    Painting_Offer += parseFloat($("#Offer_Price-"+uuid).val());
                                    rows.push(row);
                                }
                            }
                        }
                    });


                    var RecordData={
                        Entity:"Painting",
                        APIData:{
                            "id": self.id,
                            "Final_Cost":rows,
                            "Cost": Net_Cost,
                            "Painting_Offer": Painting_Offer
                        },
                        Trigger:["workflow"]
                    };
                    if(!self.Match)
                    {
                        RecordData.APIData.Expected_Painting_Costs = Expected_Painting_Costs;
                    }


                    if(self.Vendor === true)
                    {
                        RecordData.APIData.Vendor = $("#Vendor").val();
                    }

                    ZOHO.CRM.API.updateRecord(RecordData)
                        .then(function(data){
                            console.log(data);
                            /**
                             * Net_Cost return - to update CXD row in painting subform
                             */
                            ZDK.Client.sendResponse(request_uuid, {Net_Cost: Net_Cost});
                    });
                }
            }
        });
    },


    getRandomNumbers: function() {
        const typedArray = new Uint8Array(10);
        const randomValues = window.crypto.getRandomValues(typedArray);
        return randomValues.join('');
    },


    initializeCloseButton: function(request_uuid) {
        $("#close-widget-button").on("click", function(){
            ZDK.Client.sendResponse(request_uuid, {ids: self.ids});
        });
    },


    uuid: function(){
        return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
            (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16)
        );
    },


    deleteRow: function(uuid) {
        $("."+uuid).remove();
    },

    colorAndCalculate: function()
    {
        var Widget_Expected_Cost_Total = 0;
        $("#table-body tr").each(function(index,tr) {
            if ($(tr).find('input[type=checkbox]') !== undefined) {
                if ($(tr).find('input[type=checkbox]')[0].checked) {
                    var uuid = $(tr).find('input[type=checkbox]')[0].dataset.uuid;

                    Widget_Expected_Cost_Total += parseFloat($("#Cost-"+uuid).val());

                }
            }
        });
        if(self.Total_Cost_and_Bills != Widget_Expected_Cost_Total)
        {
            $(".match-validation").removeClass("valid");
            $(".match-validation").addClass(" invalid");
        }
        if(self.Total_Cost_and_Bills == Widget_Expected_Cost_Total)
        {
            $(".match-validation").removeClass("invalid");
            $(".match-validation").addClass(" valid");
        }
        $("#Total_Net_Cost").val(Widget_Expected_Cost_Total.toFixed(2));
    },

    fillAndCalculate: function(uuid,element) {
        if(element.value === "-1")
        {
            $("#Quantity-"+uuid).val(1);
            $("#Net_Price-"+uuid).val(0.00.toFixed(2));
            $("#Cost-"+uuid).val(0.00.toFixed(2));
            $("#Sales_Tax_Amount-"+uuid).val(0.00.toFixed(2));
            $("#Gross_Price-"+uuid).val( 0.00.toFixed(2));
            $("#Contribution_Margin-"+uuid).val(0.00.toFixed(2));
            $("#Expected_Margin-"+uuid).val( 0.00.toFixed(2) );
            $("#Net_Discount-"+uuid).val(0.00.toFixed(2));
            $("#Gross_Discount-"+uuid).val(0.00.toFixed(2));
            $("#Sales_Tax_in_Percent_Discount-"+uuid).val(0.00.toFixed(2));
            $("#Sales_Tax_in_Percent-"+uuid).val(19.00.toFixed(2));
            $("#Sales_Tax_Discount-"+uuid).val(0.00.toFixed(2));
            $("#Expected_Cost-"+uuid).val("")
        }
        if(element.value === "0")
        {
            $("#Quantity-"+uuid).val(1);
            $("#Net_Price-"+uuid).val(0.00.toFixed(2));
            $("#Cost-"+uuid).val(0.00.toFixed(2));
            $("#Sales_Tax_Amount-"+uuid).val(0.00.toFixed(2));
            $("#Gross_Price-"+uuid).val( 0.00.toFixed(2));
            $("#Contribution_Margin-"+uuid).val(0.00.toFixed(2));
            $("#Expected_Margin-"+uuid).val( 0.00.toFixed(2) );
            $("#Net_Discount-"+uuid).val(0.00.toFixed(2));
            $("#Gross_Discount-"+uuid).val(0.00.toFixed(2));
            $("#Sales_Tax_in_Percent_Discount-"+uuid).val(0.00.toFixed(2));
            $("#Sales_Tax_in_Percent-"+uuid).val(0.00.toFixed(2));
            $("#Sales_Tax_Discount-"+uuid).val(0.00.toFixed(2));
            $("#Expected_Cost-"+uuid).val("")
        }

        if(element.value !== "0")
        {
            for (index in element.children) {

                var option = element.children[Number(index)];
                if(option.value === element.value){
                    var Quantity = 1;



                    if(option.dataset.net_price === "null")
                    {
                        option.dataset.net_price = 0;
                    }

                    var Net_Price = Number(option.dataset.net_price).toFixed(2);
                    var Cost = 0.00;
                    var Net_Discount = parseFloat($("#Net_Discount-"+uuid).val());

                    if(option.dataset.sales_tax_in_percent === "null")
                    {
                        option.dataset.sales_tax_in_percent = 0;
                    }

                    var Sales_Tax_in_Percent_Discount = 19.00;
                    var Sales_Tax_In_Percent = parseFloat(option.dataset.sales_tax_in_percent);
                    var Sales_Tax_Amount = ((Net_Price / 100) * Sales_Tax_In_Percent).toFixed(2);

                    if($("#Expected_Cost-"+uuid).val() != "")
                    {
                        var Expected_Cost = parseFloat($("#Expected_Cost-"+uuid).val());
                    }else {
                        var Expected_Cost = "";
                    }

                    var Net_Price_Total = ((Net_Price * Quantity) - Net_Discount);


                    $("#Cost_category-"+uuid).val(option.dataset.cost_category ?? "");
                    $("#Quantity-"+uuid).val(Quantity);
                    $("#Net_Discount-"+uuid).val(0.00.toFixed(2));
                    $("#Gross_Discount-"+uuid).val(0.00.toFixed(2));
                    $("#Net_Price-"+uuid).val(Number(Net_Price).toFixed(2));
                    $("#Net_Price_Total-"+uuid).val(Number(Net_Price_Total).toFixed(2));
                    $("#Cost-"+uuid).val(Cost.toFixed(2));
                    $("#Sales_Tax_Amount-"+uuid).val(Number(Sales_Tax_Amount).toFixed(2));
                    $("#Gross_Price-"+uuid).val( (Number(Net_Price_Total) + Number(Sales_Tax_Amount)).toFixed(2));
                    $("#Contribution_Margin-"+uuid).val( (Number(Net_Price_Total) - Number(Cost)).toFixed(2));


                    if(Expected_Cost != "")
                    {
                        $("#Expected_Margin-"+uuid).val( (Net_Price_Total - (Expected_Cost * Quantity)).toFixed(2) );
                    }else {
                        $("#Expected_Margin-"+uuid).val( 0.00.toFixed(2) );
                    }


                    $("#Sales_Tax_in_Percent_Discount-"+uuid).val(19.00.toFixed(2));
                    $("#Sales_Tax_in_Percent-"+uuid).val(Sales_Tax_In_Percent.toFixed(2));

                    $("#Sales_Tax_Discount-"+uuid).val( ((Net_Price_Total / 100) * Sales_Tax_in_Percent_Discount).toFixed(2) );
                }


                if((element.length -1) == Number(index))
                {
                    break;
                }
            };
        }
    },


    calculate: function(uuid,type) {
        var CalculateStop = false;

        //Diagnosis Way
        var Quantity = parseFloat($("#Quantity-"+uuid).val()) ?? 1;
        var Net_Price = parseFloat($("#Net_Price-"+uuid).val());
        var Net_Price_After_Discount = 0;
        var Net_Price_Total = parseFloat($("#Net_Price_Total-"+uuid).val());
        var Cost = parseFloat($("#Cost-"+uuid).val());
        var Expected_Cost = parseFloat($("#Expected_Cost-"+uuid).val());
        var Net_Discount = parseFloat($("#Net_Discount-"+uuid).val());
        var Gross_Discount = parseFloat($("#Gross_Discount-"+uuid).val());
        var Sales_Tax_in_Percent_Discount = parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val());
        var Sales_Tax_in_Percent = parseFloat($("#Sales_Tax_in_Percent-"+uuid).val());

        //Service Way
        if(Number.isNaN(Net_Price) && $("#Service-"+uuid).val() !== "0" && self.trigger !== "Painting Module")
        {

            for (let option of $("#Service-"+uuid)[0].children) {
                if($("#Service-"+uuid).val() === option.attributes.value.nodeValue)
                {
                    Net_Price = parseFloat($(option).data("net_price"));
                    Net_Price_After_Discount = 0;
                    Cost = parseFloat($(option).data("cost"));
                    Quantity = 1;
                    Net_Discount = parseFloat($("#Net_Discount-"+uuid).val());
                    Gross_Discount = parseFloat($("#Gross_Discount-"+uuid).val());
                    Sales_Tax_in_Percent_Discount = parseFloat($("#Sales_Tax_in_Percent_Discount-"+uuid).val());
                    Sales_Tax_in_Percent = parseFloat($(option).data("sales_tax_in_percent"));
                    break;
                }
            }
        }
        if(Number.isNaN(Net_Price) && $("#Service-"+uuid).val() === "0" && self.trigger !== "Painting Module")
        {
            $("#Net_Discount-"+uuid).val( 0.00.toFixed(2) );
            $("#Gross_Discount-"+uuid).val( 0.00.toFixed(2) );
            CalculateStop = true;
        }
        if(Number.isNaN(Net_Price) && self.trigger !== "Painting Module")
        {
            $("#Net_Discount-"+uuid).val( 0.00.toFixed(2) );
            $("#Gross_Discount-"+uuid).val( 0.00.toFixed(2) );
            CalculateStop = true;
        }
        //=============================================================================//
        if(CalculateStop === false)
        {
            if(type === "Net_Price")
            {
                Net_Price_Total = ((Net_Price * Quantity) - Net_Discount);

                $("#Net_Price_Total-"+uuid).val( Net_Price_Total.toFixed(2) );
                $("#Gross_Price-"+uuid).val( (Net_Price_Total + ((Net_Price_Total / 100) * Sales_Tax_in_Percent)).toFixed(2) );
                $("#Cost-"+uuid).val( Cost.toFixed(2) );
                $("#Cost_Total-"+uuid).val( (Cost * Quantity).toFixed(2) );
                $("#Contribution_Margin-"+uuid).val( (Net_Price_Total - (Cost * Quantity)).toFixed(2) );
                $("#Sales_Tax_Discount-"+uuid).val( ((Net_Price_Total / 100) * Sales_Tax_in_Percent_Discount).toFixed(2) );
                if(Number.isNaN(Expected_Cost))
                {
                    $("#Expected_Margin-"+uuid).val( 0.00.toFixed(2) );
                    $("#Expected_Cost_Total-"+uuid).val( 0.00.toFixed(2) );
                }else{
                    $("#Expected_Margin-"+uuid).val( (Net_Price_Total - (Expected_Cost * Quantity)).toFixed(2) );
                    $("#Expected_Cost_Total-"+uuid).val( (Expected_Cost * Quantity).toFixed(2) );

                    $("#Sales_Tax_Amount-"+uuid).val( ((Net_Price_Total / 100) * Sales_Tax_in_Percent).toFixed(2) );
                }

            }
            if(type === "Expected_Cost")
            {
                if(Number.isNaN(Expected_Cost))
                {
                    Expected_Cost = 0.00;
                    $("#Expected_Cost-"+uuid).val( 0.00.toFixed(2)  );
                }

                Net_Price_Total = ((Net_Price * Quantity) - Net_Discount);

                if(Number.isNaN(Expected_Cost))
                {
                    $("#Expected_Margin-"+uuid).val( 0.00.toFixed(2) );
                    $("#Expected_Cost_Total-"+uuid).val( 0.00.toFixed(2) );
                }else{
                    $("#Expected_Margin-"+uuid).val( (Net_Price_Total - (Expected_Cost * Quantity)).toFixed(2) );
                    $("#Expected_Cost_Total-"+uuid).val( (Expected_Cost * Quantity).toFixed(2) );

                    $("#Sales_Tax_Amount-"+uuid).val( ((Net_Price_Total / 100) * Sales_Tax_in_Percent).toFixed(2) );
                }
            }
            if(type === "Net_Discount")
            {
                if(Net_Discount == null || Net_Discount == "" || Number.isNaN(Net_Discount))
                {
                    Net_Discount = 0.00;
                    $("#Net_Discount-"+uuid).val( 0.00.toFixed(2) );
                }

                Net_Price_Total = ((Net_Price * Quantity) - Net_Discount);


                $("#Net_Price_Total-"+uuid).val( Net_Price_Total.toFixed(2) );
                $("#Gross_Discount-"+uuid).val( (Net_Discount + (Net_Discount / 100) * Sales_Tax_in_Percent_Discount).toFixed(2) );
                $("#Sales_Tax_Amount-"+uuid).val( ((Net_Price_Total / 100) * Sales_Tax_in_Percent).toFixed(2) );
                $("#Sales_Tax_Discount-"+uuid).val( ((Net_Price_Total / 100) * Sales_Tax_in_Percent_Discount).toFixed(2) );
                $("#Gross_Price-"+uuid).val( (Net_Price_Total + ((Net_Price_Total / 100) * Sales_Tax_in_Percent)).toFixed(2) );
                $("#Contribution_Margin-"+uuid).val( (Net_Price_Total - (Cost * Quantity)).toFixed(2) );


                if(Number.isNaN(Expected_Cost))
                {
                    $("#Expected_Margin-"+uuid).val( 0.00.toFixed(2) );
                    $("#Expected_Cost_Total-"+uuid).val( 0.00.toFixed(2) );
                }else{
                    $("#Expected_Margin-"+uuid).val( (Net_Price_Total - (Expected_Cost * Quantity)).toFixed(2) );
                    $("#Expected_Cost_Total-"+uuid).val( (Expected_Cost * Quantity).toFixed(2) );
                }

            }
            if(type === "Gross_Discount")
            {
                if(Gross_Discount == null || Gross_Discount == "" || Number.isNaN(Gross_Discount))
                {
                    Gross_Discount = 0.00;
                    $("#Gross_Discount-"+uuid).val( 0.00.toFixed(2)  );
                }

                Net_Discount = (Gross_Discount / (1 + (Sales_Tax_in_Percent_Discount / 100)));
                Net_Price_Total = ((Net_Price * Quantity) - Net_Discount);


                $("#Net_Price_Total-"+uuid).val( Net_Price_Total.toFixed(2) );
                $("#Net_Discount-"+uuid).val(Net_Discount.toFixed(2) );
                $("#Sales_Tax_Amount-"+uuid).val( ((Net_Price_Total / 100) * Sales_Tax_in_Percent).toFixed(2) );
                $("#Sales_Tax_Discount-"+uuid).val( ((Net_Price_Total / 100) * Sales_Tax_in_Percent_Discount).toFixed(2) );
                $("#Gross_Price-"+uuid).val( (Net_Price_Total + ((Net_Price_Total / 100) * Sales_Tax_in_Percent)).toFixed(2) );
                $("#Contribution_Margin-"+uuid).val( (Net_Price_Total - (Cost * Quantity)).toFixed(2) );



                if(Number.isNaN(Expected_Cost))
                {
                    $("#Expected_Margin-"+uuid).val( 0.00.toFixed(2) );
                    $("#Expected_Cost_Total-"+uuid).val( 0.00.toFixed(2) );
                }else{
                    $("#Expected_Margin-"+uuid).val( (Net_Price_Total - (Expected_Cost * Quantity)).toFixed(2) );
                    $("#Expected_Cost_Total-"+uuid).val( (Expected_Cost * Quantity).toFixed(2) );
                }
            }
            if(type === "Quantity" && self.trigger !== "Painting Module")//on start calculation
            {

                Net_Price_Total = ((Net_Price * Quantity) - Net_Discount);

                $("#Net_Discount-"+uuid).val(0.00.toFixed(2) );
                $("#Gross_Discount-"+uuid).val(0.00.toFixed(2) );
                $("#Net_Price_Total-"+uuid).val( Net_Price_Total.toFixed(2) );
                $("#Sales_Tax_Amount-"+uuid).val( ((Net_Price_Total / 100) * Sales_Tax_in_Percent).toFixed(2) );
                $("#Sales_Tax_Discount-"+uuid).val( ((Net_Price_Total / 100) * Sales_Tax_in_Percent_Discount).toFixed(2) );
                $("#Gross_Price-"+uuid).val( (Net_Price_Total + ((Net_Price_Total / 100) * Sales_Tax_in_Percent)).toFixed(2) );
                $("#Cost-"+uuid).val( Cost.toFixed(2) );
                $("#Cost_Total-"+uuid).val( (Cost * Quantity).toFixed(2) );
                $("#Contribution_Margin-"+uuid).val( (Net_Price_Total - (Cost * Quantity)).toFixed(2) );


                if(Number.isNaN(Expected_Cost))
                {
                    $("#Expected_Margin-"+uuid).val( 0.00.toFixed(2) );
                    $("#Expected_Cost_Total-"+uuid).val( 0.00.toFixed(2) );
                }else{
                    $("#Expected_Margin-"+uuid).val( (Net_Price_Total - (Expected_Cost * Quantity)).toFixed(2) );
                    $("#Expected_Cost_Total-"+uuid).val( (Expected_Cost * Quantity).toFixed(2) );
                }
            }
            if(type === "Quantity" && self.trigger === "Painting Module")
            {

                Quantity = parseFloat($("#Quantity-"+uuid).val());
                Cost = parseFloat($("#Cost-"+uuid).val());

                if(Number.isNaN(Quantity))
                {
                    Quantity = 0;
                }
                if(Number.isNaN(Cost))
                {
                    Cost = 0;
                }
                $("#Cost_Total-"+uuid).val( (Cost * Quantity).toFixed(2) );
            }
            if(type === "Cost" && self.trigger === "Painting Module")
            {

                Quantity = parseFloat($("#Quantity-"+uuid).val());
                Cost = parseFloat($("#Cost-"+uuid).val());

                if(Number.isNaN(Quantity))
                {
                    Quantity = 0;
                }
                if(Number.isNaN(Cost))
                {
                    Cost = 0;
                }
                $("#Cost_Total-"+uuid).val( (Cost * Quantity).toFixed(2) );
            }
        }
    },
};