package com.ecp.les_constructions_dominic_cyr.backend.ProjectSubdomain.MapperLayer;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.ecp.les_constructions_dominic_cyr.backend.ProjectSubdomain.DataAccessLayer.Quote.Quote;
import com.ecp.les_constructions_dominic_cyr.backend.ProjectSubdomain.PresentationLayer.Quote.QuoteRequestModel;
import com.ecp.les_constructions_dominic_cyr.backend.ProjectSubdomain.PresentationLayer.Quote.QuoteResponseModel;
import java.util.List;
import org.junit.jupiter.api.Test;

class QuoteMapperTest {

    @Test
    void mapsLotIdentifierToAndFromDatabaseString() {
        String lotIdentifier = "046f5c88-5188-467a-85d8-041460f7347a";
        QuoteRequestModel request = QuoteRequestModel.builder()
                .projectIdentifier("proj-001-foresta")
                .lotIdentifier(lotIdentifier)
                .lineItems(List.of())
                .build();
        QuoteMapper mapper = new QuoteMapper();

        Quote quote = mapper.requestModelToEntity(request, "QT-0000001", "contractor");
        QuoteResponseModel response = mapper.entityToResponseModel(quote);

        assertEquals(lotIdentifier, quote.getLotIdentifier());
        assertEquals(lotIdentifier, response.getLotIdentifier());
    }
}
