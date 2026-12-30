package com.scm.forms;

/**
 * Form DTO capturing contact search criteria (field and keyword).
 */
public class ContactSearchForm {

    private String field = "all";
    private String value = "";

    public ContactSearchForm() {
    }

    public String getField() {
        return field;
    }

    public void setField(String field) {
        this.field = field;
    }

    public String getValue() {
        return value;
    }

    public void setValue(String value) {
        this.value = value;
    }
}
